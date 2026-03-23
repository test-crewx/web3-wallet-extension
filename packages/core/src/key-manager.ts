/**
 * KeyManager: Secure wallet key management and transaction signing.
 *
 * Supports HD wallet derivation (BIP-44), mnemonic import/export,
 * private key import, and EIP-1559/EIP-191/EIP-712 signing.
 *
 * Private keys are never exposed in plain text outside this module.
 */

import {
  type Hex,
  type TransactionSerializable,
  type TypedDataDomain,
  type SignableMessage,
  hexToBytes,
  bytesToHex,
} from 'viem';
import { privateKeyToAccount, type PrivateKeyAccount } from 'viem/accounts';
import type { SupportedChainId } from './chains.js';

// ─── BIP-39 / BIP-44 imports (via viem's built-in support) ───────────────

import {
  english,
  generateMnemonic,
  mnemonicToAccount,
  type HDAccount,
} from 'viem/accounts';

// ─── Encrypted keystore types ────────────────────────────────────────────

export interface EncryptedKeystore {
  version: 1;
  /** Hex-encoded encrypted data */
  ciphertext: string;
  /** Hex-encoded IV */
  iv: string;
  /** Hex-encoded salt */
  salt: string;
  /** Key derivation iterations */
  iterations: number;
}

export interface KeyManagerOptions {
  /** Default derivation path index (default: 0) */
  defaultIndex?: number;
}

// ─── Web Crypto access ───────────────────────────────────────────────────

// Lazy-loaded crypto reference
let _crypto: Crypto | undefined;

function getWebCrypto(): Crypto {
  if (_crypto) return _crypto;
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.subtle) {
    _crypto = globalThis.crypto;
    return _crypto;
  }
  throw new Error('Web Crypto API not available');
}

/**
 * Set the Crypto implementation (useful for Node.js environments).
 */
export function setWebCrypto(impl: Crypto): void {
  _crypto = impl;
}

// ─── Internal crypto helpers ─────────────────────────────────────────────

async function deriveKey(password: string, salt: Uint8Array, iterations: number): Promise<CryptoKey> {
  const webCrypto = getWebCrypto();
  const enc = new TextEncoder();
  const keyMaterial = await webCrypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return webCrypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

async function encryptData(data: Uint8Array, password: string): Promise<EncryptedKeystore> {
  const webCrypto = getWebCrypto();
  const salt = webCrypto.getRandomValues(new Uint8Array(16));
  const iv = webCrypto.getRandomValues(new Uint8Array(12));
  const iterations = 100_000;
  const key = await deriveKey(password, salt, iterations);
  const ciphertext = await webCrypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    data as BufferSource,
  );
  return {
    version: 1,
    ciphertext: bytesToHex(new Uint8Array(ciphertext)),
    iv: bytesToHex(iv),
    salt: bytesToHex(salt),
    iterations,
  };
}

async function decryptData(keystore: EncryptedKeystore, password: string): Promise<Uint8Array> {
  const salt = hexToBytes(keystore.salt as Hex);
  const iv = hexToBytes(keystore.iv as Hex);
  const ciphertext = hexToBytes(keystore.ciphertext as Hex);
  const key = await deriveKey(password, salt, keystore.iterations);
  const webCrypto = getWebCrypto();
  const plaintext = await webCrypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    ciphertext as BufferSource,
  );
  return new Uint8Array(plaintext);
}

// ─── BIP-39 helpers ──────────────────────────────────────────────────────

export type MnemonicStrength = 128 | 256; // 12 or 24 words

/**
 * Generate a new BIP-39 mnemonic phrase.
 * @param strength 128 for 12 words, 256 for 24 words (default: 128)
 */
export function generateNewMnemonic(strength: MnemonicStrength = 128): string {
  return generateMnemonic(english, strength);
}

/**
 * Validate a BIP-39 mnemonic phrase.
 */
export function validateMnemonic(mnemonic: string): boolean {
  const words = mnemonic.trim().split(/\s+/);
  if (words.length !== 12 && words.length !== 24) return false;
  // Check all words are in the English wordlist
  for (const word of words) {
    if (!english.includes(word)) return false;
  }
  // Try to derive an account to validate checksum
  try {
    mnemonicToAccount(mnemonic);
    return true;
  } catch {
    return false;
  }
}

// ─── HD derivation path ──────────────────────────────────────────────────

const BIP44_ETH_PREFIX = "m/44'/60'/0'/0";

export function getDerivationPath(index: number): string {
  return `${BIP44_ETH_PREFIX}/${index}`;
}

// ─── KeyManager class ────────────────────────────────────────────────────

export class KeyManager {
  #mnemonic: string | null = null;
  #accounts: Map<number, PrivateKeyAccount | HDAccount> = new Map();
  #privateKeys: Map<string, Hex> = new Map(); // address -> private key (for imported keys)

  /**
   * Generate a brand new wallet with a fresh mnemonic.
   * @param strength 128 for 12 words, 256 for 24 words
   */
  static generate(strength: MnemonicStrength = 128): KeyManager {
    const mnemonic = generateNewMnemonic(strength);
    return KeyManager.fromMnemonic(mnemonic);
  }

  /**
   * Import a wallet from a BIP-39 mnemonic phrase.
   */
  static fromMnemonic(mnemonic: string): KeyManager {
    if (!validateMnemonic(mnemonic)) {
      throw new Error('Invalid mnemonic phrase');
    }
    const km = new KeyManager();
    km.#mnemonic = mnemonic;
    // Derive the first account by default
    km.deriveAccount(0);
    return km;
  }

  /**
   * Import a wallet from a raw private key.
   * This creates a KeyManager with a single account (no HD derivation).
   */
  static fromPrivateKey(privateKey: Hex): KeyManager {
    const km = new KeyManager();
    const account = privateKeyToAccount(privateKey);
    km.#accounts.set(0, account);
    km.#privateKeys.set(account.address.toLowerCase(), privateKey);
    return km;
  }

  /**
   * Derive an account at the given BIP-44 index.
   * Requires the KeyManager to have been created from a mnemonic.
   */
  deriveAccount(index: number): HDAccount {
    if (!this.#mnemonic) {
      throw new Error('Cannot derive accounts without a mnemonic');
    }
    const account = mnemonicToAccount(this.#mnemonic, { addressIndex: index });
    this.#accounts.set(index, account);
    return account;
  }

  /**
   * Get the account at the given index.
   */
  getAccount(index: number = 0): PrivateKeyAccount | HDAccount {
    const account = this.#accounts.get(index);
    if (!account) {
      throw new Error(`No account at index ${index}. Derive it first.`);
    }
    return account;
  }

  /**
   * Get the address of the account at the given index.
   */
  getAddress(index: number = 0): `0x${string}` {
    return this.getAccount(index).address;
  }

  /**
   * Get all derived account addresses.
   */
  getAddresses(): `0x${string}`[] {
    return Array.from(this.#accounts.values()).map((a) => a.address);
  }

  /**
   * Get the number of derived accounts.
   */
  get accountCount(): number {
    return this.#accounts.size;
  }

  /**
   * Check if this KeyManager has a mnemonic (HD wallet).
   */
  get hasMnemonic(): boolean {
    return this.#mnemonic !== null;
  }

  // ─── Signing ──────────────────────────────────────────────────────────

  /**
   * Sign a transaction (EIP-1559).
   * Returns the signed transaction as a hex string.
   */
  async signTransaction(
    tx: TransactionSerializable,
    chainId: SupportedChainId,
    accountIndex: number = 0,
  ): Promise<Hex> {
    const account = this.getAccount(accountIndex);
    const signedTx = await account.signTransaction({
      ...tx,
      chainId,
      type: 'eip1559',
    } as any);
    return signedTx;
  }

  /**
   * Sign a personal message (EIP-191).
   * Returns the signature as a hex string.
   */
  async signMessage(
    message: string | Uint8Array,
    accountIndex: number = 0,
  ): Promise<Hex> {
    const account = this.getAccount(accountIndex);
    const signable: SignableMessage = typeof message === 'string'
      ? message
      : { raw: message };
    return account.signMessage({ message: signable });
  }

  /**
   * Sign typed data (EIP-712).
   * Returns the signature as a hex string.
   */
  async signTypedData(
    domain: TypedDataDomain,
    types: Record<string, Array<{ name: string; type: string }>>,
    primaryType: string,
    message: Record<string, unknown>,
    accountIndex: number = 0,
  ): Promise<Hex> {
    const account = this.getAccount(accountIndex);
    return account.signTypedData({
      domain,
      types,
      primaryType,
      message,
    } as any);
  }

  // ─── Keystore export/import ──────────────────────────────────────────

  /**
   * Export the wallet as an encrypted keystore (password-protected).
   * Exports the mnemonic if available, otherwise the private key of account 0.
   */
  async exportKeystore(password: string): Promise<EncryptedKeystore> {
    if (!password || password.length < 8) {
      throw new Error('Password must be at least 8 characters');
    }

    const data = this.#mnemonic
      ? new TextEncoder().encode(JSON.stringify({ type: 'mnemonic', value: this.#mnemonic }))
      : (() => {
          const address = this.getAddress(0).toLowerCase();
          const pk = this.#privateKeys.get(address);
          if (!pk) throw new Error('No exportable key data');
          return new TextEncoder().encode(JSON.stringify({ type: 'privateKey', value: pk }));
        })();

    return encryptData(data, password);
  }

  /**
   * Import a wallet from an encrypted keystore.
   */
  static async fromKeystore(keystore: EncryptedKeystore, password: string): Promise<KeyManager> {
    const decrypted = await decryptData(keystore, password);
    const parsed = JSON.parse(new TextDecoder().decode(decrypted));

    if (parsed.type === 'mnemonic') {
      return KeyManager.fromMnemonic(parsed.value);
    } else if (parsed.type === 'privateKey') {
      return KeyManager.fromPrivateKey(parsed.value as Hex);
    }

    throw new Error('Unknown keystore format');
  }

  // ─── Mnemonic export (controlled) ────────────────────────────────────

  /**
   * Export the mnemonic phrase. Use with extreme caution.
   * Returns null if the wallet was imported from a private key.
   */
  exportMnemonic(): string | null {
    return this.#mnemonic;
  }
}

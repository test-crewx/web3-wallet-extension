import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import {
  KeyManager,
  generateNewMnemonic,
  validateMnemonic,
  getDerivationPath,
  setWebCrypto,
} from '../key-manager.js';
import type { EncryptedKeystore } from '../key-manager.js';
import { parseTransaction, recoverMessageAddress, recoverTypedDataAddress } from 'viem';
import { webcrypto } from 'node:crypto';

// Set up Web Crypto for Node.js test environment
beforeAll(() => {
  setWebCrypto(webcrypto as unknown as Crypto);
});

// Known test mnemonic (DO NOT use in production)
const TEST_MNEMONIC =
  'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

describe('generateNewMnemonic', () => {
  it('generates a 12-word mnemonic by default', () => {
    const mnemonic = generateNewMnemonic();
    expect(mnemonic.split(' ')).toHaveLength(12);
  });

  it('generates a 24-word mnemonic with strength 256', () => {
    const mnemonic = generateNewMnemonic(256);
    expect(mnemonic.split(' ')).toHaveLength(24);
  });

  it('generates different mnemonics each time', () => {
    const a = generateNewMnemonic();
    const b = generateNewMnemonic();
    expect(a).not.toBe(b);
  });
});

describe('validateMnemonic', () => {
  it('validates a correct 12-word mnemonic', () => {
    expect(validateMnemonic(TEST_MNEMONIC)).toBe(true);
  });

  it('validates a freshly generated mnemonic', () => {
    const mnemonic = generateNewMnemonic();
    expect(validateMnemonic(mnemonic)).toBe(true);
  });

  it('rejects an invalid mnemonic', () => {
    expect(validateMnemonic('not a valid mnemonic phrase at all')).toBe(false);
  });

  it('rejects wrong word count', () => {
    expect(validateMnemonic('abandon abandon abandon')).toBe(false);
  });

  it('rejects mnemonic with non-BIP39 words', () => {
    expect(
      validateMnemonic(
        'zzzzz zzzzz zzzzz zzzzz zzzzz zzzzz zzzzz zzzzz zzzzz zzzzz zzzzz zzzzz',
      ),
    ).toBe(false);
  });
});

describe('getDerivationPath', () => {
  it('returns correct BIP-44 Ethereum path', () => {
    expect(getDerivationPath(0)).toBe("m/44'/60'/0'/0/0");
    expect(getDerivationPath(1)).toBe("m/44'/60'/0'/0/1");
    expect(getDerivationPath(5)).toBe("m/44'/60'/0'/0/5");
  });
});

describe('KeyManager', () => {
  describe('generate', () => {
    it('creates a new wallet with 12-word mnemonic', () => {
      const km = KeyManager.generate();
      expect(km.hasMnemonic).toBe(true);
      expect(km.accountCount).toBe(1);
      expect(km.getAddress(0)).toMatch(/^0x[0-9a-fA-F]{40}$/);
    });

    it('creates a new wallet with 24-word mnemonic', () => {
      const km = KeyManager.generate(256);
      expect(km.hasMnemonic).toBe(true);
      const mnemonic = km.exportMnemonic()!;
      expect(mnemonic.split(' ')).toHaveLength(24);
    });
  });

  describe('fromMnemonic', () => {
    it('imports from a known mnemonic and derives correct address', () => {
      const km = KeyManager.fromMnemonic(TEST_MNEMONIC);
      // Well-known address for this mnemonic at index 0
      expect(km.getAddress(0).toLowerCase()).toBe(
        '0x9858effd232b4033e47d90003d41ec34ecaeda94',
      );
    });

    it('throws on invalid mnemonic', () => {
      expect(() => KeyManager.fromMnemonic('invalid mnemonic')).toThrow(
        'Invalid mnemonic phrase',
      );
    });

    it('exports mnemonic correctly', () => {
      const km = KeyManager.fromMnemonic(TEST_MNEMONIC);
      expect(km.exportMnemonic()).toBe(TEST_MNEMONIC);
    });
  });

  describe('fromPrivateKey', () => {
    it('imports from a private key', () => {
      const km = KeyManager.fromPrivateKey(
        '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80',
      );
      expect(km.hasMnemonic).toBe(false);
      expect(km.accountCount).toBe(1);
      expect(km.getAddress(0).toLowerCase()).toBe(
        '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266',
      );
    });

    it('returns null for exportMnemonic', () => {
      const km = KeyManager.fromPrivateKey(
        '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80',
      );
      expect(km.exportMnemonic()).toBeNull();
    });

    it('cannot derive additional accounts', () => {
      const km = KeyManager.fromPrivateKey(
        '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80',
      );
      expect(() => km.deriveAccount(1)).toThrow(
        'Cannot derive accounts without a mnemonic',
      );
    });
  });

  describe('HD derivation', () => {
    let km: InstanceType<typeof KeyManager>;

    beforeEach(() => {
      km = KeyManager.fromMnemonic(TEST_MNEMONIC);
    });

    it('derives multiple accounts at different indices', () => {
      km.deriveAccount(1);
      km.deriveAccount(2);
      expect(km.accountCount).toBe(3); // 0, 1, 2
      const addresses = km.getAddresses();
      expect(addresses).toHaveLength(3);
      // All addresses should be unique
      expect(new Set(addresses).size).toBe(3);
    });

    it('returns consistent addresses for same index', () => {
      const addr1 = km.getAddress(0);
      km.deriveAccount(0); // re-derive
      const addr2 = km.getAddress(0);
      expect(addr1).toBe(addr2);
    });

    it('throws when getting non-derived account', () => {
      expect(() => km.getAccount(5)).toThrow('No account at index 5');
    });
  });

  describe('signTransaction', () => {
    it('produces a valid signed EIP-1559 transaction', async () => {
      const km = KeyManager.fromPrivateKey(
        '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80',
      );
      const tx = {
        to: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8' as `0x${string}`,
        value: 1000000000000000n, // 0.001 ETH
        maxFeePerGas: 20000000000n,
        maxPriorityFeePerGas: 1000000000n,
        nonce: 0,
        gas: 21000n,
      };

      const signed = await km.signTransaction(tx, 1);
      expect(signed).toMatch(/^0x/);
      // Should be parseable
      const parsed = parseTransaction(signed);
      expect(parsed.to?.toLowerCase()).toBe(
        '0x70997970C51812dc3A010C7d01b50e0d17dc79C8'.toLowerCase(),
      );
    });
  });

  describe('signMessage (EIP-191)', () => {
    it('produces a valid personal sign', async () => {
      const km = KeyManager.fromPrivateKey(
        '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80',
      );
      const message = 'Hello, Web3!';
      const signature = await km.signMessage(message);

      expect(signature).toMatch(/^0x[0-9a-fA-F]{130}$/);

      // Recover the signer address
      const recovered = await recoverMessageAddress({
        message,
        signature,
      });
      expect(recovered.toLowerCase()).toBe(km.getAddress(0).toLowerCase());
    });

    it('signs Uint8Array messages', async () => {
      const km = KeyManager.fromPrivateKey(
        '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80',
      );
      const message = new TextEncoder().encode('Binary message');
      const signature = await km.signMessage(message);
      expect(signature).toMatch(/^0x/);
    });
  });

  describe('signTypedData (EIP-712)', () => {
    it('produces a valid EIP-712 signature', async () => {
      const km = KeyManager.fromPrivateKey(
        '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80',
      );

      const domain = {
        name: 'Test',
        version: '1',
        chainId: 1,
        verifyingContract: '0xCcCCccccCCCCcCCCCCCcCcCccCcCCCcCcccccccC' as `0x${string}`,
      };
      const types = {
        Mail: [
          { name: 'from', type: 'address' },
          { name: 'to', type: 'address' },
          { name: 'contents', type: 'string' },
        ],
      };
      const message = {
        from: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
        to: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
        contents: 'Hello!',
      };

      const signature = await km.signTypedData(domain, types, 'Mail', message);
      expect(signature).toMatch(/^0x[0-9a-fA-F]{130}$/);

      // Recover signer
      const recovered = await recoverTypedDataAddress({
        domain,
        types,
        primaryType: 'Mail',
        message,
        signature,
      });
      expect(recovered.toLowerCase()).toBe(km.getAddress(0).toLowerCase());
    });
  });

  describe('encrypted keystore', () => {
    const PASSWORD = 'test-password-123';

    it('exports and imports mnemonic keystore', async () => {
      const km = KeyManager.fromMnemonic(TEST_MNEMONIC);
      const keystore = await km.exportKeystore(PASSWORD);

      expect(keystore.version).toBe(1);
      expect(keystore.ciphertext).toMatch(/^0x/);
      expect(keystore.iv).toMatch(/^0x/);
      expect(keystore.salt).toMatch(/^0x/);

      const restored = await KeyManager.fromKeystore(keystore, PASSWORD);
      expect(restored.getAddress(0)).toBe(km.getAddress(0));
      expect(restored.exportMnemonic()).toBe(TEST_MNEMONIC);
    });

    it('exports and imports private key keystore', async () => {
      const pk = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80' as `0x${string}`;
      const km = KeyManager.fromPrivateKey(pk);
      const keystore = await km.exportKeystore(PASSWORD);

      const restored = await KeyManager.fromKeystore(keystore, PASSWORD);
      expect(restored.getAddress(0)).toBe(km.getAddress(0));
      expect(restored.hasMnemonic).toBe(false);
    });

    it('fails with wrong password', async () => {
      const km = KeyManager.fromMnemonic(TEST_MNEMONIC);
      const keystore = await km.exportKeystore(PASSWORD);

      await expect(
        KeyManager.fromKeystore(keystore, 'wrong-password'),
      ).rejects.toThrow();
    });

    it('requires minimum password length', async () => {
      const km = KeyManager.fromMnemonic(TEST_MNEMONIC);
      await expect(km.exportKeystore('short')).rejects.toThrow(
        'Password must be at least 8 characters',
      );
    });
  });
});

import { describe, it, expect, beforeEach, vi } from "vitest";

// Mock chrome.storage.local
const mockStore: Record<string, unknown> = {};

const chromeMock = {
  storage: {
    local: {
      get: vi.fn((keys: string[], callback: (result: Record<string, unknown>) => void) => {
        const result: Record<string, unknown> = {};
        for (const key of keys) {
          if (key in mockStore) {
            result[key] = mockStore[key];
          }
        }
        callback(result);
      }),
      set: vi.fn((items: Record<string, unknown>, callback: () => void) => {
        Object.assign(mockStore, items);
        callback();
      }),
      remove: vi.fn((_key: string, callback: () => void) => {
        callback();
      }),
      clear: vi.fn((callback: () => void) => {
        callback();
      }),
    },
  },
  runtime: {
    onInstalled: { addListener: vi.fn() },
    onMessage: { addListener: vi.fn() },
  },
};

vi.stubGlobal("chrome", chromeMock);

const { handleMessage } = await import("../background");

describe("background message handler", () => {
  beforeEach(() => {
    for (const key of Object.keys(mockStore)) {
      delete mockStore[key];
    }
    vi.clearAllMocks();
  });

  it("should return default wallet state when none exists", async () => {
    const result = await handleMessage({ type: "GET_WALLET_STATE" });
    expect(result).toEqual({
      address: null,
      chainId: 1,
      isLocked: true,
    });
  });

  it("should return stored wallet state", async () => {
    mockStore["walletState"] = {
      address: "0x123",
      chainId: 137,
      isLocked: false,
    };
    const result = await handleMessage({ type: "GET_WALLET_STATE" });
    expect(result).toEqual({
      address: "0x123",
      chainId: 137,
      isLocked: false,
    });
  });

  it("should update wallet state with SET_WALLET_STATE", async () => {
    // Start with default
    const initial = await handleMessage({ type: "GET_WALLET_STATE" });
    expect(initial).toEqual({
      address: null,
      chainId: 1,
      isLocked: true,
    });

    // Update chainId
    const updated = await handleMessage({
      type: "SET_WALLET_STATE",
      payload: { chainId: 42161 },
    });
    expect(updated).toEqual({
      address: null,
      chainId: 42161,
      isLocked: true,
    });

    // Verify persistence
    const fetched = await handleMessage({ type: "GET_WALLET_STATE" });
    expect(fetched).toEqual({
      address: null,
      chainId: 42161,
      isLocked: true,
    });
  });

  it("should partially update wallet state", async () => {
    mockStore["walletState"] = {
      address: "0xabc",
      chainId: 1,
      isLocked: false,
    };

    const result = await handleMessage({
      type: "SET_WALLET_STATE",
      payload: { address: "0xdef" },
    });

    expect(result).toEqual({
      address: "0xdef",
      chainId: 1,
      isLocked: false,
    });
  });

  it("should return error for unknown message type", async () => {
    const result = await handleMessage({ type: "UNKNOWN_TYPE" });
    expect(result).toEqual({ error: "Unknown message type: UNKNOWN_TYPE" });
  });
});

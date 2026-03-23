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
      remove: vi.fn((key: string, callback: () => void) => {
        delete mockStore[key];
        callback();
      }),
      clear: vi.fn((callback: () => void) => {
        for (const key of Object.keys(mockStore)) {
          delete mockStore[key];
        }
        callback();
      }),
    },
  },
};

// Set up global chrome mock before importing storage
vi.stubGlobal("chrome", chromeMock);

// Dynamic import so the mock is in place
const { storage } = await import("../storage");

describe("storage wrapper", () => {
  beforeEach(() => {
    for (const key of Object.keys(mockStore)) {
      delete mockStore[key];
    }
    vi.clearAllMocks();
  });

  it("should set and get a value", async () => {
    await storage.set("testKey", { foo: "bar" });
    const result = await storage.get<{ foo: string }>("testKey");
    expect(result).toEqual({ foo: "bar" });
  });

  it("should return null for missing key", async () => {
    const result = await storage.get("nonexistent");
    expect(result).toBeNull();
  });

  it("should remove a value", async () => {
    await storage.set("toRemove", "value");
    await storage.remove("toRemove");
    const result = await storage.get("toRemove");
    expect(result).toBeNull();
  });

  it("should clear all values", async () => {
    await storage.set("a", 1);
    await storage.set("b", 2);
    await storage.clear();
    const a = await storage.get("a");
    const b = await storage.get("b");
    expect(a).toBeNull();
    expect(b).toBeNull();
  });

  it("should overwrite existing values", async () => {
    await storage.set("key", "original");
    await storage.set("key", "updated");
    const result = await storage.get<string>("key");
    expect(result).toBe("updated");
  });
});

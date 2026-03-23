import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryCache } from '../cache.js';

describe('MemoryCache', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('stores and retrieves values', () => {
    const cache = new MemoryCache<string>();
    cache.set('key', 'value');
    expect(cache.get('key')).toBe('value');
  });

  it('returns undefined for missing keys', () => {
    const cache = new MemoryCache<string>();
    expect(cache.get('missing')).toBeUndefined();
  });

  it('expires entries after TTL', () => {
    const cache = new MemoryCache<string>(1000); // 1 second TTL
    cache.set('key', 'value');

    expect(cache.get('key')).toBe('value');

    vi.advanceTimersByTime(1001);

    expect(cache.get('key')).toBeUndefined();
  });

  it('supports custom TTL per entry', () => {
    const cache = new MemoryCache<string>(10_000);
    cache.set('short', 'value', 500);
    cache.set('long', 'value', 5000);

    vi.advanceTimersByTime(600);

    expect(cache.get('short')).toBeUndefined();
    expect(cache.get('long')).toBe('value');
  });

  it('has() checks existence and expiry', () => {
    const cache = new MemoryCache<string>(1000);
    cache.set('key', 'value');

    expect(cache.has('key')).toBe(true);

    vi.advanceTimersByTime(1001);

    expect(cache.has('key')).toBe(false);
  });

  it('delete() removes entries', () => {
    const cache = new MemoryCache<string>();
    cache.set('key', 'value');
    cache.delete('key');
    expect(cache.get('key')).toBeUndefined();
  });

  it('clear() removes all entries', () => {
    const cache = new MemoryCache<string>();
    cache.set('a', '1');
    cache.set('b', '2');
    cache.clear();
    expect(cache.size).toBe(0);
  });

  it('size excludes expired entries', () => {
    const cache = new MemoryCache<string>(1000);
    cache.set('a', '1');
    cache.set('b', '2', 500);

    expect(cache.size).toBe(2);

    vi.advanceTimersByTime(600);

    expect(cache.size).toBe(1);
  });
});

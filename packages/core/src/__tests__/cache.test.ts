import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryCache } from '../cache';

describe('MemoryCache', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('stores and retrieves values', () => {
    const cache = new MemoryCache<string>();
    cache.set('key1', 'value1');
    expect(cache.get('key1')).toBe('value1');
  });

  it('returns undefined for missing keys', () => {
    const cache = new MemoryCache<string>();
    expect(cache.get('missing')).toBeUndefined();
  });

  it('expires entries after TTL', () => {
    const cache = new MemoryCache<string>(1000); // 1 second TTL
    cache.set('key1', 'value1');

    expect(cache.get('key1')).toBe('value1');

    vi.advanceTimersByTime(1001);

    expect(cache.get('key1')).toBeUndefined();
  });

  it('supports custom TTL per entry', () => {
    const cache = new MemoryCache<string>(10000);
    cache.set('short', 'value', 500);
    cache.set('long', 'value', 5000);

    vi.advanceTimersByTime(600);

    expect(cache.get('short')).toBeUndefined();
    expect(cache.get('long')).toBe('value');
  });

  it('has() returns correct status', () => {
    const cache = new MemoryCache<string>(1000);
    cache.set('key1', 'value1');

    expect(cache.has('key1')).toBe(true);
    expect(cache.has('missing')).toBe(false);

    vi.advanceTimersByTime(1001);

    expect(cache.has('key1')).toBe(false);
  });

  it('delete() removes entries', () => {
    const cache = new MemoryCache<string>();
    cache.set('key1', 'value1');
    cache.delete('key1');
    expect(cache.get('key1')).toBeUndefined();
  });

  it('clear() removes all entries', () => {
    const cache = new MemoryCache<string>();
    cache.set('key1', 'value1');
    cache.set('key2', 'value2');
    cache.clear();
    expect(cache.size).toBe(0);
  });

  it('size prunes expired entries', () => {
    const cache = new MemoryCache<string>(1000);
    cache.set('key1', 'value1');
    cache.set('key2', 'value2');

    expect(cache.size).toBe(2);

    vi.advanceTimersByTime(1001);

    expect(cache.size).toBe(0);
  });
});

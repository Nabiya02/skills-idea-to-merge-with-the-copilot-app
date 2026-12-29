import assert from 'node:assert/strict';
import test from 'node:test';
import { createSlug, formatBookmark, loadBookmarks, normalizeUrl } from '../src/lib/bookmarks.js';

test('normalizes URLs with or without https:// to the same value', () => {
  assert.equal(
    normalizeUrl('www.example.com'),
    normalizeUrl('https://www.example.com')
  );
  assert.equal(normalizeUrl('www.example.com'), 'https://www.example.com');
  assert.equal(normalizeUrl(' www.example.com/path '), 'https://www.example.com/path');
});

test('recovers from empty, corrupted, legacy, and non-array storage values', () => {
  const invalidStorageValues = [
    null,
    '',
    '{not valid json',
    JSON.stringify({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    JSON.stringify([{ originalUrl: 'https://www.example.com', slug: 'mona-7fk2' }]),
  ];

  for (const value of invalidStorageValues) {
    assert.doesNotThrow(() => loadBookmarks(value));
    assert.deepEqual(loadBookmarks(value), []);
  }
});

test('drops malformed entries while retaining valid saved bookmarks', () => {
  const saved = loadBookmarks(
    JSON.stringify([
      { url: 'www.example.com', slug: 'mona-7fk2' },
      { url: 'javascript:alert(1)', slug: 'mona-1234' },
      { url: 'https://www.example.org', slug: '<script>' },
      null,
    ])
  );

  assert.deepEqual(saved, [
    { url: 'https://www.example.com', slug: 'mona-7fk2' },
  ]);
});

test('formats a bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    'https://www.example.com :: mona-7fk2'
  );
});

test('creates a four-character base62 slug with the mona- prefix', () => {
  assert.match(createSlug(123456), /^mona-[0-9a-zA-Z]{4}$/);
});

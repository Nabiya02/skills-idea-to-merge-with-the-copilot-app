/** @typedef {{ url: string, slug: string }} Bookmark */

const slugAlphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const slugSpace = slugAlphabet.length ** 4;

/**
 * @param {string} value
 * @returns {string}
 */
export function normalizeUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) throw new TypeError('Enter a URL to save.');

  const withScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed.replace(/^\/\//, '')}`;

  let url;
  try {
    url = new URL(withScheme);
  } catch {
    throw new TypeError('Enter a valid URL.');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new TypeError('Only http:// and https:// links can be saved.');
  }

  const normalized = url.toString();
  return url.pathname === '/' && !url.search && !url.hash
    ? normalized.slice(0, -1)
    : normalized;
}

/**
 * @param {number} randomValue
 * @returns {string}
 */
export function createSlug(randomValue) {
  if (!Number.isSafeInteger(randomValue)) {
    throw new TypeError('Slug input must be a safe integer.');
  }

  let value = ((randomValue % slugSpace) + slugSpace) % slugSpace;
  let suffix = '';
  for (let index = 0; index < 4; index += 1) {
    suffix = slugAlphabet[value % slugAlphabet.length] + suffix;
    value = Math.floor(value / slugAlphabet.length);
  }
  return `mona-${suffix}`;
}

/**
 * @param {unknown} value
 * @returns {value is Bookmark}
 */
function isBookmark(value) {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    typeof Reflect.get(value, 'url') === 'string' &&
    typeof Reflect.get(value, 'slug') === 'string' &&
    /^mona-[0-9a-zA-Z]{1,4}$/.test(Reflect.get(value, 'slug'))
  );
}

/**
 * Treat saved JSON as untrusted; malformed entries are discarded individually.
 * @param {unknown} serialized
 * @returns {Bookmark[]}
 */
export function loadBookmarks(serialized) {
  if (typeof serialized !== 'string' || serialized.trim() === '') return [];

  try {
    const parsed = JSON.parse(serialized);
    if (!Array.isArray(parsed)) return [];

    /** @type {Bookmark[]} */
    const bookmarks = [];
    for (const candidate of parsed) {
      if (!isBookmark(candidate) || candidate.url.trim() === '') continue;
      try {
        bookmarks.push({
          url: normalizeUrl(candidate.url),
          slug: candidate.slug,
        });
      } catch {
        // Invalid URLs in persisted data are treated like any other malformed entry.
      }
    }
    return bookmarks;
  } catch {
    return [];
  }
}

/**
 * @param {Bookmark} bookmark
 * @returns {string}
 */
export function formatBookmark(bookmark) {
  return `${bookmark.url} :: ${bookmark.slug}`;
}

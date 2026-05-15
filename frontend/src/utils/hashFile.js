/**
 * hashFile.js
 * Computes SHA-256 hash of a file using ONLY the Web Crypto API.
 * File content never leaves the user's device.
 */

/**
 * Reads a File object into an ArrayBuffer and computes its SHA-256 hash.
 * @param {File} file
 * @returns {Promise<string>} hex-encoded SHA-256 digest
 */
export async function hashFile(file) {
  const arrayBuffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

/**
 * Truncates a long hash for display purposes.
 * @param {string} hash - Full hex hash
 * @param {number} start - Characters to show from start
 * @param {number} end - Characters to show from end
 * @returns {string}
 */
export function truncateHash(hash, start = 8, end = 4) {
  if (!hash || hash.length <= start + end) return hash;
  return `${hash.slice(0, start)}...${hash.slice(-end)}`;
}

/**
 * Formats file size into human-readable form.
 * @param {number} bytes
 * @returns {string}
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

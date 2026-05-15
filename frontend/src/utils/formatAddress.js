/**
 * formatAddress.js
 * Utility functions for formatting Ethereum addresses and IDs.
 */

/**
 * Truncates an Ethereum address for display.
 * @param {string} address - Full 0x... address
 * @param {number} start - Chars from start (including 0x)
 * @param {number} end - Chars from end
 * @returns {string}
 */
export function formatAddress(address, start = 6, end = 4) {
  if (!address) return '';
  if (address.length <= start + end) return address;
  return `${address.slice(0, start)}...${address.slice(-end)}`;
}

/**
 * Generates a CyberLedger document ID from a transaction hash.
 * Format: CL-XXXXXXXX (8 uppercase hex chars)
 * @param {string} txHash
 * @returns {string}
 */
export function generateDocumentId(txHash) {
  if (!txHash) return 'CL-UNKNOWN';
  const clean = txHash.replace('0x', '').toUpperCase();
  return `CL-${clean.slice(0, 8)}`;
}

/**
 * Formats a Unix timestamp to a human-readable UTC string.
 * @param {number|string} timestamp - Unix seconds
 * @returns {string}
 */
export function formatTimestamp(timestamp) {
  if (!timestamp) return '—';
  const date = new Date(Number(timestamp) * 1000);
  return date.toISOString().replace('T', ' ').replace('.000Z', ' UTC');
}

/**
 * Returns a short date string for display in tables.
 * @param {number|string} timestamp
 * @returns {string}
 */
export function formatDate(timestamp) {
  if (!timestamp) return '—';
  const date = new Date(Number(timestamp) * 1000);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * Formats a block number with thousands separator.
 * @param {number|string} blockNumber
 * @returns {string}
 */
export function formatBlock(blockNumber) {
  if (!blockNumber) return '—';
  return `#${Number(blockNumber).toLocaleString()}`;
}

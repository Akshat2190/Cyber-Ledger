/**
 * contractConfig.js
 * Exports ABI and Polygon Amoy chain configuration.
 */

export const POLYGON_AMOY_CHAIN_ID = 80002;

export const POLYGON_AMOY_CONFIG = {
  chainId: `0x${POLYGON_AMOY_CHAIN_ID.toString(16)}`,
  chainName: 'Polygon Amoy Testnet',
  nativeCurrency: {
    name: 'MATIC',
    symbol: 'MATIC',
    decimals: 18,
  },
  rpcUrls: ['https://rpc-amoy.polygon.technology/'],
  blockExplorerUrls: ['https://amoy.polygonscan.com/'],
};

export const CONTRACT_ADDRESS = '0x0000000000000000000000000000000000000000'; // Replace with deployed address

export const CONTRACT_ABI = [
  {
    name: 'registerDocument',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'documentHash', type: 'bytes32' },
      { name: 'documentName', type: 'string' },
      { name: 'documentType', type: 'string' },
      { name: 'ownerName', type: 'string' },
      { name: 'notes', type: 'string' },
      { name: 'ipfsCid', type: 'string' },
    ],
    outputs: [],
  },
  {
    name: 'verifyDocument',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'documentHash', type: 'bytes32' }],
    outputs: [
      {
        type: 'tuple',
        name: 'result',
        components: [
          { name: 'exists', type: 'bool' },
          { name: 'isRevoked', type: 'bool' },
          { name: 'documentName', type: 'string' },
          { name: 'documentType', type: 'string' },
          { name: 'ownerAddress', type: 'address' },
          { name: 'ownerName', type: 'string' },
          { name: 'notes', type: 'string' },
          { name: 'ipfsCid', type: 'string' },
          { name: 'timestamp', type: 'uint256' },
          { name: 'blockNumber', type: 'uint256' },
          { name: 'revokedAt', type: 'uint256' },
        ],
      },
    ],
  },
  {
    name: 'revokeDocument',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'documentHash', type: 'bytes32' }],
    outputs: [],
  },
  {
    name: 'getMyDocuments',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: 'hashes', type: 'bytes32[]' }],
  },
  {
    name: 'DocumentRegistered',
    type: 'event',
    inputs: [
      { indexed: true, name: 'documentHash', type: 'bytes32' },
      { indexed: true, name: 'owner', type: 'address' },
      { indexed: false, name: 'documentName', type: 'string' },
      { indexed: false, name: 'timestamp', type: 'uint256' },
    ],
  },
  {
    name: 'DocumentRevoked',
    type: 'event',
    inputs: [
      { indexed: true, name: 'documentHash', type: 'bytes32' },
      { indexed: true, name: 'owner', type: 'address' },
      { indexed: false, name: 'revokedAt', type: 'uint256' },
    ],
  },
];

/**
 * Generates a Polygonscan URL for a transaction.
 * @param {string} txHash
 * @returns {string}
 */
export function polygonscanTx(txHash) {
  return `https://amoy.polygonscan.com/tx/${txHash}`;
}

/**
 * Generates a Polygonscan URL for an address.
 * @param {string} address
 * @returns {string}
 */
export function polygonscanAddress(address) {
  return `https://amoy.polygonscan.com/address/${address}`;
}

/**
 * demoData.js
 * Mock blockchain data used in Demo Mode.
 * All data is clearly fake but realistic-looking.
 */

export const DEMO_WALLET = '0x742d35Cc6634C0532925a3b8D4C9E2f44e8f44e';
export const DEMO_NETWORK = 'Polygon Amoy';

export const DEMO_DOCUMENTS = [
  {
    id: 'CL-A3F8B2C1',
    name: 'University Degree — Computer Science',
    type: 'Academic Certificate',
    typeCode: 'academic',
    owner: '0x742d35Cc6634C0532925a3b8D4C9E2f44e8f44e',
    hash: 'a3f8b2c1d4e5f67890abcdef1234567890abcdef1234567890abcdef1234567890',
    blockNumber: 12847392,
    timestamp: 1747211282,
    txHash: '0xa3f8b2c1d4e5f678900000000000000000000000000000000000000000000001',
    status: 'active',
    notes: 'Bachelor of Science, Class of 2024, GPA 3.9',
  },
  {
    id: 'CL-D4E5F678',
    name: 'Non-Disclosure Agreement — Acme Corp',
    type: 'Legal Contract',
    typeCode: 'legal',
    owner: '0x742d35Cc6634C0532925a3b8D4C9E2f44e8f44e',
    hash: 'd4e5f67890abcdef1234567890abcdef1234567890abcdef1234567890abcdef12',
    blockNumber: 12850104,
    timestamp: 1747254000,
    txHash: '0xd4e5f67890abcdef000000000000000000000000000000000000000000000002',
    status: 'active',
    notes: 'Mutual NDA valid for 3 years from signing date',
  },
  {
    id: 'CL-90ABCDEF',
    name: 'Medical Clearance Certificate',
    type: 'Medical Record',
    typeCode: 'medical',
    owner: '0x742d35Cc6634C0532925a3b8D4C9E2f44e8f44e',
    hash: '90abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
    blockNumber: 12851730,
    timestamp: 1747298400,
    txHash: '0x90abcdef1234567800000000000000000000000000000000000000000000003',
    status: 'revoked',
    revokedAt: 1747384800,
    notes: 'Pre-employment medical clearance',
  },
  {
    id: 'CL-12345678',
    name: 'National Identity Document',
    type: 'Government ID',
    typeCode: 'government',
    owner: '0x742d35Cc6634C0532925a3b8D4C9E2f44e8f44e',
    hash: '1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef12',
    blockNumber: 12853200,
    timestamp: 1747342800,
    txHash: '0x1234567890abcdef000000000000000000000000000000000000000000000004',
    status: 'active',
    notes: '',
  },
  {
    id: 'CL-FEDCBA98',
    name: 'Service Agreement — TechVenture Ltd',
    type: 'Corporate Agreement',
    typeCode: 'corporate',
    owner: '0x742d35Cc6634C0532925a3b8D4C9E2f44e8f44e',
    hash: 'fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210fe',
    blockNumber: 12854900,
    timestamp: 1747400000,
    txHash: '0xfedcba9876543210000000000000000000000000000000000000000000000005',
    status: 'active',
    notes: 'Annual service retainer contract',
  },
];

export const DEMO_STATS = {
  totalDocuments: 5,
  verifiedToday: 38,
  tamperedCaught: 2,
};

/**
 * Simulates a blockchain verification result for a dropped file in demo mode.
 * Always returns VALID with realistic data.
 * @param {string} hash - SHA-256 hash of the dropped file
 * @returns {object} verification result
 */
export function getDemoVerifyResult(hash) {
  return {
    status: 'valid',
    document: {
      id: 'CL-A3F8B2C1',
      name: 'University Degree — Computer Science',
      type: 'Academic Certificate',
      owner: '0x742d35Cc6634C0532925a3b8D4C9E2f44e8f44e',
      blockNumber: 12847392,
      timestamp: 1747211282,
      txHash: '0xa3f8b2c1d4e5f678900000000000000000000000000000000000000000000001',
      storedHash: hash,
      currentHash: hash,
    },
  };
}

/**
 * Simulates a register transaction in demo mode.
 * @param {object} formData
 * @param {string} hash
 * @returns {Promise<object>}
 */
export async function demoRegister(formData, hash) {
  await delay(1500);
  const suffix = hash.slice(0, 8).toUpperCase();
  return {
    id: `CL-${suffix}`,
    txHash: `0x${hash.slice(0, 64)}`,
    blockNumber: 12847392 + Math.floor(Math.random() * 10000),
    timestamp: Math.floor(Date.now() / 1000),
    ipfsCid: `Qm${hash.slice(0, 44)}`,
  };
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

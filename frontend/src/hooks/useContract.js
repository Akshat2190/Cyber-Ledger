/**
 * useContract.js
 * Provides read/write access to the CyberLedger smart contract.
 * Falls back to demo mode when no wallet is connected.
 */
import { useCallback } from 'react';
import { Contract, toBeHex, zeroPadValue } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../utils/contractConfig';
import { demoRegister, getDemoVerifyResult } from '../utils/demoData';
import { generateDocumentId } from '../utils/formatAddress';

function hexToBytes32(hexHash) {
  // Ensure the hash is padded to bytes32
  return zeroPadValue(`0x${hexHash}`, 32);
}

export function useContract(provider, isDemo = false) {
  const getContract = useCallback((withSigner = false) => {
    if (!provider || isDemo) return null;
    if (withSigner) {
      // getSigner returns a promise in ethers v6
      return provider.getSigner().then(signer => new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer));
    }
    return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
  }, [provider, isDemo]);

  /**
   * Register a document on the blockchain.
   */
  const registerDocument = useCallback(async ({ hash, name, type, ownerName, notes, ipfsCid = '' }) => {
    if (isDemo) {
      return demoRegister({ name, type, ownerName, notes }, hash);
    }

    const signerContract = await getContract(true);
    if (!signerContract) throw new Error('Wallet not connected');

    const bytes32Hash = hexToBytes32(hash);
    const tx = await signerContract.registerDocument(bytes32Hash, name, type, ownerName, notes, ipfsCid);
    const receipt = await tx.wait();

    return {
      id: generateDocumentId(tx.hash),
      txHash: tx.hash,
      blockNumber: receipt.blockNumber,
      timestamp: Math.floor(Date.now() / 1000),
      ipfsCid,
    };
  }, [isDemo, getContract]);

  /**
   * Verify a document by hash.
   */
  const verifyDocument = useCallback(async (hash) => {
    if (isDemo) {
      await new Promise(r => setTimeout(r, 1500));
      return getDemoVerifyResult(hash);
    }

    const contract = getContract(false);
    if (!contract) throw new Error('Provider not available');

    const bytes32Hash = hexToBytes32(hash);
    const result = await contract.verifyDocument(bytes32Hash);

    if (!result.exists) {
      return { status: 'not_found' };
    }

    if (result.isRevoked) {
      return {
        status: 'revoked',
        document: {
          id: generateDocumentId(bytes32Hash),
          name: result.documentName,
          type: result.documentType,
          owner: result.ownerAddress,
          blockNumber: Number(result.blockNumber),
          timestamp: Number(result.timestamp),
          revokedAt: Number(result.revokedAt),
          storedHash: hash,
          currentHash: hash,
        },
      };
    }

    return {
      status: 'valid',
      document: {
        id: generateDocumentId(bytes32Hash),
        name: result.documentName,
        type: result.documentType,
        owner: result.ownerAddress,
        ownerName: result.ownerName,
        blockNumber: Number(result.blockNumber),
        timestamp: Number(result.timestamp),
        storedHash: hash,
        currentHash: hash,
        ipfsCid: result.ipfsCid,
      },
    };
  }, [isDemo, getContract]);

  /**
   * Revoke a document by hash.
   */
  const revokeDocument = useCallback(async (hash) => {
    if (isDemo) {
      await new Promise(r => setTimeout(r, 1500));
      return { success: true };
    }

    const signerContract = await getContract(true);
    if (!signerContract) throw new Error('Wallet not connected');

    const bytes32Hash = hexToBytes32(hash);
    const tx = await signerContract.revokeDocument(bytes32Hash);
    await tx.wait();
    return { success: true, txHash: tx.hash };
  }, [isDemo, getContract]);

  return {
    registerDocument,
    verifyDocument,
    revokeDocument,
  };
}

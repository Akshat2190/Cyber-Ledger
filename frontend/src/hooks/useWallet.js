/**
 * useWallet.js
 * Manages MetaMask connection, network validation, account changes, and chain changes.
 */
import { useState, useEffect, useCallback } from 'react';
import { BrowserProvider } from 'ethers';
import { POLYGON_AMOY_CHAIN_ID, POLYGON_AMOY_CONFIG } from '../utils/contractConfig';

const METAMASK_ERROR_MESSAGES = {
  4001: 'Connection rejected. Please approve the connection request in MetaMask.',
  4902: 'Polygon Amoy network not found in MetaMask. Adding it now...',
  '-32002': 'MetaMask is already processing a request. Check the MetaMask extension.',
  '-32603': 'Internal MetaMask error. Please try again.',
};

function parseMetaMaskError(error) {
  const code = error?.code?.toString();
  if (METAMASK_ERROR_MESSAGES[code]) return METAMASK_ERROR_MESSAGES[code];
  if (error?.message?.includes('user rejected')) return 'Transaction rejected by user.';
  if (error?.message?.includes('insufficient funds')) return 'Insufficient MATIC for gas fees.';
  return error?.message || 'An unexpected error occurred.';
}

export function useWallet() {
  const [address, setAddress] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [provider, setProvider] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [isCorrectNetwork, setIsCorrectNetwork] = useState(false);

  const isMetaMaskInstalled = typeof window !== 'undefined' && Boolean(window.ethereum?.isMetaMask);

  // Check if already connected on mount
  useEffect(() => {
    if (!isMetaMaskInstalled) return;

    const checkExisting = async () => {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          const ethProvider = new BrowserProvider(window.ethereum);
          const network = await ethProvider.getNetwork();
          setAddress(accounts[0]);
          setChainId(Number(network.chainId));
          setProvider(ethProvider);
          setIsCorrectNetwork(Number(network.chainId) === POLYGON_AMOY_CHAIN_ID);
        }
      } catch {
        // Not connected, ignore
      }
    };

    checkExisting();
  }, [isMetaMaskInstalled]);

  // Listen for account/chain changes
  useEffect(() => {
    if (!isMetaMaskInstalled) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        setAddress(null);
        setProvider(null);
        setChainId(null);
        setIsCorrectNetwork(false);
      } else {
        setAddress(accounts[0]);
      }
    };

    const handleChainChanged = (chainIdHex) => {
      const newChainId = parseInt(chainIdHex, 16);
      setChainId(newChainId);
      setIsCorrectNetwork(newChainId === POLYGON_AMOY_CHAIN_ID);
      // Refresh provider on chain change
      if (window.ethereum) {
        setProvider(new BrowserProvider(window.ethereum));
      }
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, [isMetaMaskInstalled]);

  const connect = useCallback(async () => {
    if (!isMetaMaskInstalled) {
      setError('MetaMask not installed. Please install it from metamask.io');
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const ethProvider = new BrowserProvider(window.ethereum);
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const network = await ethProvider.getNetwork();
      const currentChainId = Number(network.chainId);

      setAddress(accounts[0]);
      setChainId(currentChainId);
      setProvider(ethProvider);

      if (currentChainId !== POLYGON_AMOY_CHAIN_ID) {
        setIsCorrectNetwork(false);
        // Try to switch network
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: POLYGON_AMOY_CONFIG.chainId }],
          });
          setIsCorrectNetwork(true);
        } catch (switchError) {
          if (switchError.code === 4902) {
            // Add the network
            try {
              await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [POLYGON_AMOY_CONFIG],
              });
              setIsCorrectNetwork(true);
            } catch (addError) {
              setError(`Could not add Polygon Amoy: ${parseMetaMaskError(addError)}`);
            }
          } else {
            setError(`Network switch failed: ${parseMetaMaskError(switchError)}`);
          }
        }
      } else {
        setIsCorrectNetwork(true);
      }
    } catch (err) {
      setError(parseMetaMaskError(err));
    } finally {
      setIsConnecting(false);
    }
  }, [isMetaMaskInstalled]);

  const disconnect = useCallback(() => {
    setAddress(null);
    setProvider(null);
    setChainId(null);
    setIsCorrectNetwork(false);
    setError(null);
  }, []);

  const switchNetwork = useCallback(async () => {
    if (!isMetaMaskInstalled) return;
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: POLYGON_AMOY_CONFIG.chainId }],
      });
    } catch (err) {
      if (err.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [POLYGON_AMOY_CONFIG],
        });
      }
    }
  }, [isMetaMaskInstalled]);

  return {
    address,
    chainId,
    provider,
    isConnecting,
    error,
    isCorrectNetwork,
    isMetaMaskInstalled,
    isConnected: Boolean(address),
    connect,
    disconnect,
    switchNetwork,
    parseMetaMaskError,
  };
}

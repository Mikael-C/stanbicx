import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import SxsTokenArtifact from '../contracts/SxsToken.json';

const Web3Context = createContext();

export const useWeb3 = () => useContext(Web3Context);

export const Web3Provider = ({ children }) => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState('0');
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);

  // Fallback placeholder for testing if no environment variable is set
  const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '0x0Eb8e7D6c2c1ead5c5eF9c962F78aB4519F227Ea';

  const connectWallet = async () => {
    setIsConnecting(true);
    setError(null);
    try {
      if (!window.ethereum) {
        throw new Error("MetaMask is not installed. Please install it to use this feature.");
      }

      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await web3Provider.send("eth_requestAccounts", []);
      const web3Signer = await web3Provider.getSigner();
      const currentAccount = accounts[0];

      const sxsContract = new ethers.Contract(
        CONTRACT_ADDRESS,
        SxsTokenArtifact.abi,
        web3Signer
      );

      setProvider(web3Provider);
      setSigner(web3Signer);
      setContract(sxsContract);
      setAccount(currentAccount);

      await updateBalance(sxsContract, currentAccount);

    } catch (err) {
      console.error("Wallet connection failed:", err);
      setError(err.message || "Failed to connect wallet.");
    } finally {
      setIsConnecting(false);
    }
  };

  const updateBalance = useCallback(async (contractInstance, userAccount) => {
    if (contractInstance && userAccount) {
      try {
        const bal = await contractInstance.balanceOf(userAccount);
        setBalance(ethers.formatUnits(bal, 18));
      } catch (err) {
        console.error("Failed to fetch balance", err);
      }
    }
  }, []);

  const mintTokens = async (toAddress, amount) => {
    if (!contract) throw new Error("Contract not connected");
    try {
      const amountWei = ethers.parseUnits(amount.toString(), 18);
      const tx = await contract.mint(toAddress, amountWei);
      await tx.wait();
      await updateBalance(contract, account);
      return tx;
    } catch (err) {
      console.error("Mint failed:", err);
      throw err;
    }
  };

  const transferTokens = async (toAddress, amount) => {
    if (!contract) throw new Error("Contract not connected");
    try {
      const amountWei = ethers.parseUnits(amount.toString(), 18);
      const tx = await contract.transfer(toAddress, amountWei);
      await tx.wait();
      await updateBalance(contract, account);
      return tx;
    } catch (err) {
      console.error("Transfer failed:", err);
      throw err;
    }
  };

  // Listen for account changes
  useEffect(() => {
    if (window.ethereum) {
      const handleAccountsChanged = (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          // Require reconnect to re-initialize signer and contract with new account properly
          connectWallet();
        } else {
          setAccount(null);
          setContract(null);
          setBalance('0');
        }
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      };
    }
  }, []);

  return (
    <Web3Context.Provider
      value={{
        account,
        balance,
        isConnecting,
        error,
        connectWallet,
        mintTokens,
        transferTokens,
        updateBalance
      }}
    >
      {children}
    </Web3Context.Provider>
  );
};

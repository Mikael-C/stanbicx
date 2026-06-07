import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { Wallet as WalletIcon, ArrowRightLeft, Coins, AlertCircle, Loader2 } from 'lucide-react';

export const Wallet = () => {
  const { account, balance, isConnecting, error, connectWallet, mintTokens, transferTokens } = useWeb3();

  const [mintAddress, setMintAddress] = useState('');
  const [mintAmount, setMintAmount] = useState('');
  const [transferAddress, setTransferAddress] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [loadingAction, setLoadingAction] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [actionError, setActionError] = useState('');

  const handleMint = async (e) => {
    e.preventDefault();
    setLoadingAction('mint');
    setActionError('');
    setSuccessMsg('');
    try {
      await mintTokens(mintAddress || account, mintAmount);
      setSuccessMsg(`Successfully minted ${mintAmount} SXS.`);
      setMintAmount('');
    } catch (err) {
      setActionError(err.message || 'Minting failed. Ensure you have the MINTER_ROLE.');
    } finally {
      setLoadingAction(null);
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    setLoadingAction('transfer');
    setActionError('');
    setSuccessMsg('');
    try {
      await transferTokens(transferAddress, transferAmount);
      setSuccessMsg(`Successfully transferred ${transferAmount} SXS to ${transferAddress.slice(0, 6)}...`);
      setTransferAddress('');
      setTransferAmount('');
    } catch (err) {
      setActionError(err.message || 'Transfer failed.');
    } finally {
      setLoadingAction(null);
    }
  };

  if (!account) {
    return (
      <div className="p-6 bg-dark-input/40 border border-dark-border rounded-2xl text-center space-y-4 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-tr from-brand-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
        <div className="relative z-10">
          <WalletIcon className="h-12 w-12 text-brand-primary mx-auto mb-2 opacity-80" />
          <h3 className="text-lg font-bold text-white mb-2">Connect Web3 Wallet</h3>
          <p className="text-sm text-gray-400 mb-4">Connect your MetaMask wallet to interact with StanbicX Security Token (SXS).</p>
          {error && (
            <div className="p-3 bg-red-950/40 border border-red-900/50 rounded-lg flex items-start gap-2 text-red-400 text-xs text-left mb-4">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          <button
            onClick={connectWallet}
            disabled={isConnecting}
            className="w-full flex items-center justify-center gap-2 py-3 bg-brand-primary hover:bg-brand-primary/90 text-white font-semibold rounded-xl transition-all duration-200 disabled:opacity-50"
          >
            {isConnecting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Connect MetaMask'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Balance Card */}
      <div className="p-6 bg-gradient-to-br from-indigo-950/60 to-slate-900 border border-indigo-900/40 rounded-2xl relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Coins className="h-24 w-24" />
        </div>
        <div className="relative z-10">
          <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider block mb-1">
            Connected Wallet
          </span>
          <span className="text-sm font-mono text-gray-400 block mb-4 truncate" title={account}>
            {account}
          </span>
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">
            Available Balance
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-white">{parseFloat(balance).toLocaleString()}</span>
            <span className="text-lg font-bold text-brand-primary">SXS</span>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="p-3 bg-emerald-950/40 border border-emerald-900/50 rounded-lg text-emerald-400 text-xs font-medium">
          {successMsg}
        </div>
      )}
      {actionError && (
        <div className="p-3 bg-red-950/40 border border-red-900/50 rounded-lg flex items-start gap-2 text-red-400 text-xs font-medium">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{actionError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Transfer Form */}
        <div className="p-5 bg-dark-input/60 border border-dark-border rounded-2xl">
          <div className="flex items-center gap-2 mb-4">
            <ArrowRightLeft className="h-5 w-5 text-indigo-400" />
            <h4 className="font-bold text-white">Transfer SXS</h4>
          </div>
          <form onSubmit={handleTransfer} className="space-y-3">
            <div>
              <label className="text-[10px] uppercase font-semibold text-gray-500 mb-1 block">Recipient Address</label>
              <input
                type="text"
                value={transferAddress}
                onChange={(e) => setTransferAddress(e.target.value)}
                placeholder="0x..."
                required
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase font-semibold text-gray-500 mb-1 block">Amount</label>
              <input
                type="number"
                step="0.000001"
                min="0"
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value)}
                placeholder="0.0"
                required
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <button
              type="submit"
              disabled={loadingAction === 'transfer'}
              className="w-full py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-sm transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
            >
              {loadingAction === 'transfer' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send Tokens'}
            </button>
          </form>
        </div>

        {/* Mint Form */}
        <div className="p-5 bg-dark-input/60 border border-dark-border rounded-2xl">
          <div className="flex items-center gap-2 mb-4">
            <Coins className="h-5 w-5 text-emerald-400" />
            <h4 className="font-bold text-white">Mint SXS</h4>
          </div>
          <form onSubmit={handleMint} className="space-y-3">
            <div>
              <label className="text-[10px] uppercase font-semibold text-gray-500 mb-1 block">Recipient (Leave blank for self)</label>
              <input
                type="text"
                value={mintAddress}
                onChange={(e) => setMintAddress(e.target.value)}
                placeholder={account.slice(0, 8) + '...'}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase font-semibold text-gray-500 mb-1 block">Amount</label>
              <input
                type="number"
                step="0.000001"
                min="0"
                value={mintAmount}
                onChange={(e) => setMintAmount(e.target.value)}
                placeholder="0.0"
                required
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <button
              type="submit"
              disabled={loadingAction === 'mint'}
              className="w-full py-2.5 mt-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-sm transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
            >
              {loadingAction === 'mint' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Mint Tokens'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Wallet;

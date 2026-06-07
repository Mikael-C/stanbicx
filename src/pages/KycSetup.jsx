import React, { useState } from 'react';
import { useSecurity } from '../context/SecurityContext';
import { ShieldCheck, Upload, FileText, Camera, Check } from 'lucide-react';

export const KycSetup = () => {
  const [selfie, setSelfie] = useState(null);
  const [govId, setGovId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const { submitKyc, addNotification } = useSecurity();

  const handleSelfieChange = (e) => {
    if (e.target.files[0]) {
      setSelfie(e.target.files[0]);
    }
  };

  const handleGovIdChange = (e) => {
    if (e.target.files[0]) {
      setGovId(e.target.files[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selfie || !govId) {
      addNotification('Incomplete Verification', 'warning', 'Both Government ID and selfie are required for KYC verification.');
      return;
    }

    setUploading(true);
    // Simulate multi-stage upload progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          submitKyc(selfie, govId);
          setUploading(false);
          return 100;
        }
        return prev + 10;
      });
    }, 300);
  };

  return (
    <div className="w-full max-w-md p-8 rounded-2xl glassmorphism shadow-2xl relative overflow-hidden border border-dark-border">
      {/* Glow */}
      <div className="absolute -top-16 -left-16 w-36 h-36 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex flex-col items-center mb-6 relative">
        <div className="w-16 h-16 bg-gradient-to-tr from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30 mb-4 animate-pulse-glow">
          <ShieldCheck className="h-8 w-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
          KYC Compliance
        </h2>
        <p className="text-gray-400 text-sm mt-1">Identity Verification Setup</p>
      </div>

      {!uploading ? (
        <form onSubmit={handleSubmit} className="space-y-5 relative">
          <p className="text-xs text-gray-400 text-center leading-relaxed">
            In compliance with global anti-money laundering (AML) and counter-terrorism financing (CTF) standards, please upload your validation credentials.
          </p>

          {/* Gov ID Box */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">
              1. Government Issued Photo ID
            </span>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-dark-border hover:border-brand-primary rounded-xl p-4 bg-slate-950/40 hover:bg-slate-900/50 cursor-pointer transition-colors relative overflow-hidden">
              <input type="file" accept="image/*,application/pdf" onChange={handleGovIdChange} className="hidden" />
              {govId ? (
                <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
                  <Check className="h-5 w-5" />
                  <span>{govId.name.length > 20 ? govId.name.substring(0, 20) + '...' : govId.name}</span>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center">
                  <FileText className="h-6 w-6 text-gray-400 mb-1" />
                  <span className="text-xs font-semibold text-gray-300">Upload Passport or Drivers License</span>
                  <span className="text-[10px] text-gray-500 mt-0.5">PDF, PNG, JPG up to 10MB</span>
                </div>
              )}
            </label>
          </div>

          {/* Selfie Box */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-gray-300 uppercase tracking-wider">
              2. Selfie with Government ID
            </span>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-dark-border hover:border-brand-primary rounded-xl p-4 bg-slate-950/40 hover:bg-slate-900/50 cursor-pointer transition-colors relative overflow-hidden">
              <input type="file" accept="image/*" onChange={handleSelfieChange} className="hidden" />
              {selfie ? (
                <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
                  <Check className="h-5 w-5" />
                  <span>{selfie.name.length > 20 ? selfie.name.substring(0, 20) + '...' : selfie.name}</span>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center">
                  <Camera className="h-6 w-6 text-gray-400 mb-1" />
                  <span className="text-xs font-semibold text-gray-300">Take or Upload a Selfie Holding ID</span>
                  <span className="text-[10px] text-gray-500 mt-0.5">Ensure face and ID are clearly readable</span>
                </div>
              )}
            </label>
          </div>

          <button
            type="submit"
            disabled={!selfie || !govId}
            className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            Submit for Auto-Verification
          </button>
        </form>
      ) : (
        <div className="flex flex-col items-center py-8 space-y-6 animate-fade-in">
          <div className="w-full bg-dark-border h-2.5 rounded-full overflow-hidden">
            <div className="bg-brand-primary h-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="text-center">
            <h4 className="font-semibold text-gray-200">Processing Uploads</h4>
            <p className="text-xs text-gray-400 mt-1.5 font-mono">
              Encrypting and writing payloads to registry ({progress}%)
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default KycSetup;

import React from 'react';
import { useSecurity } from '../context/SecurityContext';
import { Shield, ShieldCheck, KeyRound, Smartphone, LogOut, Terminal, CheckCircle2, History, Cpu } from 'lucide-react';
import { Wallet } from '../components/Wallet';

export const Dashboard = () => {
  const { user, securityLogs, logout } = useSecurity();

  if (!user) return null;

  return (
    <div className="w-full max-w-6xl p-8 rounded-2xl glassmorphism shadow-2xl relative border border-dark-border flex flex-col md:flex-row gap-8">
      {/* Glow Effects */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Main Account details (Left Panel) */}
      <div className="flex-1 space-y-6 relative z-10 max-w-md">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-tr from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <ShieldCheck className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white leading-5">{user.fullName || 'Authorized User'}</h2>
              <span className="text-xs text-gray-400 font-semibold">@{user.username}</span>
            </div>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
            user.kycStatus === 'approved'
              ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-400'
              : 'bg-amber-950/40 border-amber-800/80 text-brand-warning animate-pulse'
          }`}>
            KYC: {user.kycStatus === 'approved' ? 'Verified' : 'Pending review'}
          </span>
        </div>

        {/* SXS-ID Card */}
        <div className="p-6 bg-gradient-to-r from-slate-900 to-slate-950 border border-slate-800 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Shield className="h-24 w-24" />
          </div>
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">
            StanbicX Security ID (SSO)
          </span>
          <span className="text-xl sm:text-2xl font-mono font-bold text-white mt-2 block tracking-wider select-all">
            {user.sxsId || 'SXS-PEND-INGV-ERIF'}
          </span>
          <p className="text-xs text-gray-400 mt-3 font-medium">
            This universal identifier grants transferrable SSO access across the StanbicX digital ecosystem.
          </p>
        </div>

        {/* Device & Integration Telemetry */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-dark-input/60 border border-dark-border rounded-xl">
            <span className="text-xs text-gray-500 block">Current Session Device</span>
            <span className="font-semibold text-sm text-gray-200 mt-1 block flex items-center gap-1.5">
              <Smartphone className="h-4 w-4 text-brand-primary" /> {user.deviceDetails?.os} ({user.deviceDetails?.browser})
            </span>
          </div>
          <div className="p-4 bg-dark-input/60 border border-dark-border rounded-xl">
            <span className="text-xs text-gray-500 block">Security Engine Protocol</span>
            <span className="font-semibold text-sm text-gray-200 mt-1 block flex items-center gap-1.5">
              <Cpu className="h-4 w-4 text-indigo-400" /> FIDO2 + ECDSA
            </span>
          </div>
        </div>

        {/* Security Checklist */}
        <div className="p-4 bg-dark-input/60 border border-dark-border rounded-xl space-y-3">
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Multi-Layer Active Credentials
          </h4>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="px-2 py-1 bg-blue-950/40 border border-blue-900/60 rounded text-blue-300 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-blue-400" /> Telegram Account Linked
            </span>
            <span className={`px-2 py-1 border rounded flex items-center gap-1 ${
              user.passcode
                ? 'bg-emerald-950/40 border-emerald-900/60 text-emerald-300'
                : 'bg-red-950/40 border-red-900/60 text-red-300'
            }`}>
              <CheckCircle2 className="h-3 w-3" /> Passcode {user.passcode ? 'Set (AVV Verified)' : 'Not Configured'}
            </span>
            <span className={`px-2 py-1 border rounded flex items-center gap-1 ${
              user.biometricsSet
                ? 'bg-emerald-950/40 border-emerald-900/60 text-emerald-300'
                : 'bg-red-950/40 border-red-900/60 text-red-300'
            }`}>
              <CheckCircle2 className="h-3 w-3" /> Biometrics {user.biometricsSet ? 'Activated' : 'Disabled'}
            </span>
          </div>
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-3 border border-red-900/30 bg-red-950/15 hover:bg-red-950/30 text-red-400 font-semibold rounded-xl transition-all duration-200"
        >
          <LogOut className="h-4 w-4" /> End SSO Active Session
        </button>
      </div>
      
      {/* Middle/Right panel for Web3 Wallet */}
      <div className="flex-1 flex flex-col relative z-10 min-w-0">
        <h3 className="font-semibold text-gray-200 text-lg mb-4 flex items-center gap-2">
          Smart Contract Dashboard
        </h3>
        <Wallet />
      </div>

      {/* Security Logs and Registry updates (Right Panel) */}
      <div className="w-full md:w-72 border-t md:border-t-0 md:border-l border-dark-border pt-6 md:pt-0 md:pl-6 flex flex-col relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <History className="h-4 w-4 text-brand-primary" />
          <h3 className="font-semibold text-gray-200 text-sm">Security Logs & Audits</h3>
        </div>

        <div className="flex-1 overflow-y-auto max-h-[360px] md:max-h-full space-y-3 pr-2 scrollbar-style">
          {securityLogs.map((log) => (
            <div key={log.id} className="p-3 bg-slate-950/50 border border-slate-900 rounded-xl space-y-1">
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${
                  log.type === 'error' ? 'bg-red-950/50 text-red-400' :
                  log.type === 'security' ? 'bg-blue-950/50 text-blue-400' : 'bg-slate-800 text-gray-400'
                }`}>
                  {log.type}
                </span>
                <span className="text-[10px] text-gray-500">{log.timestamp}</span>
              </div>
              <h5 className="text-xs font-semibold text-gray-300">{log.event}</h5>
              {log.details && (
                <p className="text-[10px] text-gray-500 font-mono leading-relaxed">{log.details}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

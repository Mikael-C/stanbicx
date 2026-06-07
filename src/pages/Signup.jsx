import React, { useState } from 'react';
import { useSecurity } from '../context/SecurityContext';
import { ShieldAlert, Send, ArrowLeft } from 'lucide-react';

export const Signup = () => {
  const [telegram, setTelegram] = useState('');
  const [loading, setLoading] = useState(false);
  const { requestOtp, setCurrentStep } = useSecurity();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!telegram) return;
    setLoading(true);
    // Request Telegram OTP for Signup
    await requestOtp(telegram, true);
    setLoading(false);
  };

  return (
    <div className="w-full max-w-md p-8 rounded-2xl glassmorphism shadow-2xl relative overflow-hidden border border-dark-border">
      {/* Glow Effect */}
      <div className="absolute -top-16 -right-16 w-36 h-36 bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex flex-col items-center mb-8 relative">
        <div className="w-16 h-16 bg-gradient-to-tr from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30 mb-4 animate-pulse-glow">
          <ShieldAlert className="h-8 w-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
          Register SXS-ID
        </h2>
        <p className="text-gray-400 text-sm mt-1">Create Universal StanbicX Security ID</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 relative">
        <div>
          <label htmlFor="telegram-signup" className="block text-sm font-medium text-gray-300 mb-2">
            Telegram Username
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 font-semibold select-none">
              @
            </span>
            <input
              type="text"
              id="telegram-signup"
              placeholder="telegram_handle"
              value={telegram}
              onChange={(e) => setTelegram(e.target.value.replace('@', ''))}
              required
              className="input-style pl-8"
            />
          </div>
          <p className="text-xs text-gray-500 mt-2">
            This handle will serve as your primary authorization channel and social verification identity.
          </p>
        </div>

        <button type="submit" disabled={loading || !telegram} className="btn-primary flex items-center justify-center gap-2">
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              Initialize Registration <Send className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-dark-border text-center relative">
        <button
          onClick={() => setCurrentStep('login')}
          className="text-gray-400 hover:text-white font-medium inline-flex items-center gap-2 transition-colors group"
        >
          <ArrowLeft className="h-4 w-4 transform group-hover:-translate-x-1 transition-transform" />
          Back to Sign In
        </button>
      </div>
    </div>
  );
};

export default Signup;

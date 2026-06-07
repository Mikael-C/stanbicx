import React, { useState, useEffect } from 'react';
import { useSecurity } from '../context/SecurityContext';
import { KeyRound, ArrowLeft } from 'lucide-react';

export const OtpValidation = () => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes (600s)
  const { verifyOtp, otpDetails, requestOtp, registrationData, setCurrentStep, addNotification } = useSecurity();

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (code.length !== 6) {
      addNotification('Invalid Code', 'warning', 'OTP must be exactly 6 digits.');
      return;
    }
    setLoading(true);
    const success = await verifyOtp(code);
    setLoading(false);
    if (!success) {
      setCode('');
    }
  };

  const handleResend = async () => {
    if (timeLeft > 570) {
      addNotification('Rate Limited', 'warning', 'Please wait before requesting a new code.');
      return;
    }
    setLoading(true);
    try {
      await requestOtp(registrationData.username, otpDetails.isSignUp);
      setTimeLeft(600);
    } catch (error) {
      addNotification('Error', 'error', 'Too many requests. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 rounded-2xl glassmorphism shadow-2xl relative overflow-hidden border border-dark-border">
      {/* Glow */}
      <div className="absolute -top-16 -left-16 w-36 h-36 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex flex-col items-center mb-8 relative">
        <div className="w-16 h-16 bg-gradient-to-tr from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30 mb-4 animate-pulse-glow">
          <KeyRound className="h-8 w-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
          Identity Verification
        </h2>
        <p className="text-gray-400 text-sm mt-1">
          Verification code sent to <span className="text-blue-400 font-semibold">@{registrationData.username}</span>
        </p>
      </div>



      <form onSubmit={handleSubmit} className="space-y-6 relative">
        <div>
          <label htmlFor="otp-input" className="block text-center text-sm font-medium text-gray-300 mb-4">
            Enter 6-Digit One-Time Password
          </label>
          <input
            type="text"
            id="otp-input"
            maxLength={6}
            placeholder="000000"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            className="w-full text-center text-3xl font-mono tracking-widest px-4 py-3 bg-dark-input border border-dark-border rounded-lg text-dark-text focus:outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary transition-all duration-200 placeholder-gray-600"
            required
            autoFocus
          />
        </div>

        <div className="flex justify-between items-center text-xs text-gray-400">
          <span>Expires in: <strong className="text-brand-warning">{formatTime(timeLeft)}</strong></span>
          <button
            type="button"
            onClick={handleResend}
            disabled={timeLeft > 570} // limit resend to once per 30s
            className={`font-semibold transition-colors ${
              timeLeft > 570
                ? 'text-gray-600 cursor-not-allowed'
                : 'text-brand-primary hover:text-indigo-400'
            }`}
          >
            Resend Code
          </button>
        </div>

        <button type="submit" disabled={loading || code.length !== 6} className="btn-primary">
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mx-auto animate-spin"></div>
          ) : (
            'Verify & Continue'
          )}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-dark-border text-center relative">
        <button
          onClick={() => setCurrentStep(otpDetails.isSignUp ? 'signup' : 'login')}
          className="text-gray-400 hover:text-white font-medium inline-flex items-center gap-2 transition-colors group"
        >
          <ArrowLeft className="h-4 w-4 transform group-hover:-translate-x-1 transition-transform" />
          Change Account Identifier
        </button>
      </div>
    </div>
  );
};

export default OtpValidation;

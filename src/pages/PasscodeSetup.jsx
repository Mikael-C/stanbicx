import React, { useState } from 'react';
import { useSecurity } from '../context/SecurityContext';
import { Lock, Eye, EyeOff, Check, AlertCircle } from 'lucide-react';

export const PasscodeSetup = () => {
  const [passcode, setPasscode] = useState('');
  const [showPass, setShowPass] = useState(false);
  const { submitPasscode, registrationData } = useSecurity();

  // Run dynamic AVV checklist status
  const getAvvChecks = () => {
    const isLength6 = passcode.length === 6;
    const isNumeric = /^\d+$/.test(passcode);
    
    // Check repeating/sequential
    const hasRepeating = /0{6}|1{6}|2{6}|3{6}|4{6}|5{6}|6{6}|7{6}|8{6}|9{6}/.test(passcode);
    const sequential = ['123456', '234567', '345678', '456789', '567890', '654321', '765432', '876543', '987654', '098765'];
    const hasSequential = sequential.includes(passcode);
    
    // Check DOB relation
    let hasDobYear = false;
    let hasDobDayMonth = false;
    if (registrationData.dob) {
      const [year, month, day] = registrationData.dob.split('-');
      if (passcode.includes(year)) hasDobYear = true;
      if (passcode.includes(day + month) || passcode.includes(month + day)) hasDobDayMonth = true;
    }

    return {
      length: isLength6 && isNumeric,
      complexity: passcode.length > 0 && !hasRepeating && !hasSequential,
      dobSafety: passcode.length > 0 && !hasDobYear && !hasDobDayMonth
    };
  };

  const checks = getAvvChecks();

  const handleSubmit = (e) => {
    e.preventDefault();
    submitPasscode(passcode);
  };

  return (
    <div className="w-full max-w-md p-8 rounded-2xl glassmorphism shadow-2xl relative overflow-hidden border border-dark-border">
      {/* Glow */}
      <div className="absolute -top-16 -left-16 w-36 h-36 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex flex-col items-center mb-6 relative">
        <div className="w-16 h-16 bg-gradient-to-tr from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30 mb-4 animate-pulse-glow">
          <Lock className="h-8 w-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
          Security Passcode
        </h2>
        <p className="text-gray-400 text-sm mt-1">Configure your SSO Access PIN</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 relative">
        <div>
          <label htmlFor="passcode-input" className="block text-sm font-medium text-gray-300 mb-2">
            6-Digit PIN
          </label>
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              id="passcode-input"
              maxLength={6}
              placeholder="••••••"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value.replace(/\D/g, ''))}
              className="w-full tracking-widest text-center text-2xl px-4 py-3 bg-dark-input border border-dark-border rounded-lg text-dark-text focus:outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary transition-all duration-200"
              required
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white"
            >
              {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* AVV Feedback Checklist */}
        <div className="p-4 bg-slate-950/50 border border-dark-border rounded-xl space-y-3">
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Automated Verification Rules (AVV)
          </h4>
          
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              {checks.length ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <AlertCircle className="h-4 w-4 text-gray-500" />
              )}
              <span className={checks.length ? 'text-emerald-400' : 'text-gray-400'}>
                Exactly 6 numeric digits
              </span>
            </div>

            <div className="flex items-center gap-2">
              {checks.complexity ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <AlertCircle className="h-4 w-4 text-gray-500" />
              )}
              <span className={checks.complexity ? 'text-emerald-400' : 'text-gray-400'}>
                No repeating (e.g. 111111) or sequential (e.g. 123456) sequences
              </span>
            </div>

            <div className="flex items-center gap-2">
              {checks.dobSafety ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <AlertCircle className="h-4 w-4 text-gray-500" />
              )}
              <span className={checks.dobSafety ? 'text-emerald-400' : 'text-gray-400'}>
                Must not match or contain birth year or date parts
              </span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={!checks.length || !checks.complexity || !checks.dobSafety}
          className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0"
        >
          Confirm Passcode
        </button>
      </form>
    </div>
  );
};

export default PasscodeSetup;

import React, { useState } from 'react';
import { useSecurity } from '../context/SecurityContext';
import { User, Calendar, Phone, ShieldCheck } from 'lucide-react';

export const AccountSetup = () => {
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [phone, setPhone] = useState('');
  const { submitInfo, addNotification } = useSecurity();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fullName || !dob || !phone) {
      addNotification('Missing Details', 'warning', 'All profile details are required to configure SSO access.');
      return;
    }
    submitInfo(fullName, dob, phone);
  };

  return (
    <div className="w-full max-w-md p-8 rounded-2xl glassmorphism shadow-2xl relative overflow-hidden border border-dark-border">
      {/* Glow */}
      <div className="absolute -top-16 -right-16 w-36 h-36 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex flex-col items-center mb-8 relative">
        <div className="w-16 h-16 bg-gradient-to-tr from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30 mb-4 animate-pulse-glow">
          <ShieldCheck className="h-8 w-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
          Profile Details
        </h2>
        <p className="text-gray-400 text-sm mt-1">Configure your SSO Identity Profile</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 relative">
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-1.5">
            <User className="h-4 w-4 text-brand-primary" /> Full Name
          </label>
          <input
            type="text"
            id="fullName"
            placeholder="John Doe"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="input-style"
          />
        </div>

        <div>
          <label htmlFor="dob" className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-brand-primary" /> Date of Birth
          </label>
          <input
            type="date"
            id="dob"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            required
            className="input-style"
          />
          <p className="text-[11px] text-gray-500 mt-1.5">
            Required for identity verification and Automated Passcode strength checks.
          </p>
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-1.5">
            <Phone className="h-4 w-4 text-brand-primary" /> Phone Number
          </label>
          <input
            type="tel"
            id="phone"
            placeholder="+1 (555) 019-2834"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            className="input-style"
          />
        </div>

        <button type="submit" className="btn-primary mt-2">
          Save & Proceed
        </button>
      </form>
    </div>
  );
};

export default AccountSetup;

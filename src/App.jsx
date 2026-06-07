import React from 'react';
import { SecurityProvider, useSecurity } from './context/SecurityContext';
import { Web3Provider } from './context/Web3Context';
import Login from './pages/Login';
import Signup from './pages/Signup';
import OtpValidation from './pages/OtpValidation';
import AccountSetup from './pages/AccountSetup';
import PasscodeSetup from './pages/PasscodeSetup';
import BiometricSetup from './pages/BiometricSetup';
import KycSetup from './pages/KycSetup';
import Dashboard from './pages/Dashboard';
import TameNotification from './components/TameNotification';
import { Shield } from 'lucide-react';

const AuthLayout = () => {
  const { currentStep } = useSecurity();

  const renderActiveStep = () => {
    switch (currentStep) {
      case 'login':
        return <Login />;
      case 'signup':
        return <Signup />;
      case 'otp':
        return <OtpValidation />;
      case 'info':
        return <AccountSetup />;
      case 'passcode':
        return <PasscodeSetup />;
      case 'biometrics':
        return <BiometricSetup />;
      case 'kyc':
        return <KycSetup />;
      case 'dashboard':
        return <Dashboard />;
      default:
        return <Login />;
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg text-dark-text flex flex-col justify-between items-center p-6 gradient-glow relative overflow-x-hidden">
      {/* Decorative top grid */}
      <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-blue-900/10 to-transparent pointer-events-none"></div>

      <header className="w-full max-w-4xl flex items-center justify-between py-4 border-b border-dark-border/40 relative z-15">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-brand-primary" />
          <span className="font-extrabold tracking-tight text-white">STANBIC<span className="text-brand-primary">X</span> SECURE</span>
        </div>
        <div className="text-xs text-gray-500 font-mono select-none">
          SYSTEM CLASSIFIED // LEVEL 4
        </div>
      </header>

      <main className="flex-1 w-full flex items-center justify-center py-12 relative z-10">
        {renderActiveStep()}
      </main>

      <footer className="w-full max-w-4xl border-t border-dark-border/40 py-4 text-center text-xs text-gray-600 relative z-15">
        &copy; {new Date().getFullYear()} StanbicX Security, Inc. All rights protected under international encryption protocols.
      </footer>

      {/* TAME Notification System container */}
      <TameNotification />
    </div>
  );
};

function App() {
  return (
    <Web3Provider>
      <SecurityProvider>
        <AuthLayout />
      </SecurityProvider>
    </Web3Provider>
  );
}

export default App;

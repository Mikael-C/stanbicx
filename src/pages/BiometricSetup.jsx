import React, { useState } from 'react';
import { useSecurity } from '../context/SecurityContext';
import { Fingerprint, Smartphone, ScanFace, Check } from 'lucide-react';

export const BiometricSetup = () => {
  const [enrolling, setEnrolling] = useState(false);
  const [biometricType, setBiometricType] = useState(null); // touch, face
  const [complete, setComplete] = useState(false);
  const { submitBiometrics, addNotification } = useSecurity();

  const handleEnroll = (type) => {
    setBiometricType(type);
    setEnrolling(true);
    addNotification(
      'WebAuthn Initialized',
      'info',
      `Prompting credential enrollment challenge for ${type === 'face' ? 'FaceID' : 'TouchID'}...`
    );

    // Simulate WebAuthn asymmetric key pair generation
    setTimeout(() => {
      setEnrolling(false);
      setComplete(true);
      submitBiometrics(true);
    }, 3000);
  };

  return (
    <div className="w-full max-w-md p-8 rounded-2xl glassmorphism shadow-2xl relative overflow-hidden border border-dark-border">
      {/* Glow */}
      <div className="absolute -top-16 -right-16 w-36 h-36 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex flex-col items-center mb-8 relative">
        <div className="w-16 h-16 bg-gradient-to-tr from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30 mb-4 animate-pulse-glow">
          <Smartphone className="h-8 w-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
          Biometric Sign In
        </h2>
        <p className="text-gray-400 text-sm mt-1 flex items-center gap-1.5">
          Enroll FIDO2 / WebAuthn credentials
        </p>
      </div>

      {!enrolling && !complete && (
        <div className="space-y-6 relative">
          <p className="text-sm text-gray-300 text-center leading-relaxed">
            Register your device's biometric capability to enable lightning-fast, secure sign-in without passcodes.
          </p>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleEnroll('touch')}
              className="flex flex-col items-center p-6 bg-dark-input hover:bg-slate-800 border border-dark-border rounded-xl group transition-all duration-200"
            >
              <Fingerprint className="h-10 w-10 text-brand-primary group-hover:scale-110 transition-transform mb-3" />
              <span className="font-semibold text-sm text-gray-200">TouchID</span>
              <span className="text-[10px] text-gray-500 mt-1">Fingerprint scanner</span>
            </button>

            <button
              onClick={() => handleEnroll('face')}
              className="flex flex-col items-center p-6 bg-dark-input hover:bg-slate-800 border border-dark-border rounded-xl group transition-all duration-200"
            >
              <ScanFace className="h-10 w-10 text-brand-accent group-hover:scale-110 transition-transform mb-3" />
              <span className="font-semibold text-sm text-gray-200">FaceID</span>
              <span className="text-[10px] text-gray-500 mt-1">3D facial scanner</span>
            </button>
          </div>

          <button
            onClick={() => submitBiometrics(true)}
            className="btn-secondary mt-2 text-center"
          >
            Skip for Now
          </button>
        </div>
      )}

      {enrolling && (
        <div className="flex flex-col items-center py-8 space-y-6 animate-fade-in">
          <div className="relative w-24 h-24 flex items-center justify-center">
            {/* Spinning Radar Ring */}
            <div className="absolute inset-0 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
            {biometricType === 'face' ? (
              <ScanFace className="h-12 w-12 text-indigo-400 animate-pulse" />
            ) : (
              <Fingerprint className="h-12 w-12 text-blue-400 animate-pulse" />
            )}
          </div>
          <div className="text-center">
            <h4 className="font-semibold text-gray-200">Enrolling {biometricType === 'face' ? 'FaceID' : 'TouchID'}</h4>
            <p className="text-xs text-gray-400 mt-1.5 font-mono">
              Generating public/private keypair...
            </p>
          </div>
        </div>
      )}

      {complete && (
        <div className="flex flex-col items-center py-8 space-y-6 animate-fade-in">
          <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center">
            <Check className="h-8 w-8 text-emerald-400" />
          </div>
          <div className="text-center">
            <h4 className="font-semibold text-emerald-400">Enrollment Complete</h4>
            <p className="text-xs text-gray-400 mt-1">
              FIDO2 credentials verified and stored locally.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default BiometricSetup;

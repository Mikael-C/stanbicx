import React, { createContext, useContext, useState, useEffect } from 'react';

const SecurityContext = createContext();

export const useSecurity = () => useContext(SecurityContext);

const MOCK_API_URL = 'http://localhost:3001';

export const SecurityProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [currentStep, setCurrentStep] = useState('login'); // login, signup, otp, info, passcode, biometrics, kyc, dashboard
  const [registrationData, setRegistrationData] = useState({
    username: '', // Telegram ID or Phone
    fullName: '',
    dob: '',
    phone: '',
    passcode: '',
    biometricsSet: false,
    kycStatus: 'pending_setup', // pending_setup, pending_review, approved, rejected
    kycDetails: null,
    sxsId: '',
    deviceDetails: {
      browser: navigator.userAgent.includes('Chrome') ? 'Chrome' : 'Browser',
      os: navigator.userAgent.includes('Windows') ? 'Windows' : 'OS',
      lastSeen: new Date().toLocaleTimeString(),
    }
  });

  const [otpDetails, setOtpDetails] = useState({
    code: '',
    expiresAt: null,
    isSignUp: false,
  });

  const [notifications, setNotifications] = useState([]);
  const [securityLogs, setSecurityLogs] = useState([]);

  // Load state on mount if saved
  useEffect(() => {
    const savedUser = localStorage.getItem('sxs_user');
    const savedLogs = localStorage.getItem('sxs_logs');
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      setUser(parsed);
      setCurrentStep('dashboard');
    }
    if (savedLogs) {
      setSecurityLogs(JSON.parse(savedLogs));
    } else {
      addLog('System Initialized', 'info', 'StanbicX Security engine operational');
    }
  }, []);

  const addNotification = (message, type = 'info', description = '') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    const newNotif = { id, message, type, description, timestamp: new Date().toLocaleTimeString() };
    setNotifications((prev) => [newNotif, ...prev].slice(0, 5));
    // Auto-remove toast after 4s
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 4000);
  };

  const addLog = (event, type = 'info', details = '') => {
    const newLog = {
      id: Date.now(),
      event,
      type,
      details,
      timestamp: new Date().toLocaleString()
    };
    setSecurityLogs((prev) => {
      const updated = [newLog, ...prev].slice(0, 20);
      localStorage.setItem('sxs_logs', JSON.stringify(updated));
      return updated;
    });
  };

  // Generate unique SXS-ID: SXS-XXXX-XXXX-XXXX
  const generateSxsId = () => {
    const segments = [];
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let i = 0; i < 3; i++) {
      let segment = '';
      for (let j = 0; j < 4; j++) {
        segment += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      segments.push(segment);
    }
    return `SXS-${segments.join('-')}`;
  };

  // OTP Simulator
  const requestOtp = async (username, isSignUp) => {
    // Generate a 6-digit OTP
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    setOtpDetails({
      code: generatedOtp,
      expiresAt: expiry,
      isSignUp
    });

    setRegistrationData(prev => ({ ...prev, username }));

    // Log the simulated OTP sending
    addLog('OTP Sent', 'security', `Telegram OTP sent to ${username}`);
    addNotification('OTP Sent Successfully', 'success', `A secure code has been sent via Telegram. Hint: your OTP code is: ${generatedOtp}`);
    
    // Simulate push to JSON mock server if active
    try {
      await fetch(`${MOCK_API_URL}/otps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: Date.now().toString(),
          username,
          code: generatedOtp,
          expiresAt: expiry.toISOString(),
          used: false
        })
      });
    } catch (e) {
      // JSON server not running or unreachable, fallback silently
    }

    setCurrentStep('otp');
    return generatedOtp;
  };

  // Verify OTP
  const verifyOtp = async (inputCode) => {
    const now = new Date();
    if (!otpDetails.code || inputCode !== otpDetails.code) {
      addNotification('Authentication Failed', 'error', 'Invalid OTP passcode.');
      addLog('Authentication Failed', 'error', `Invalid OTP entered for ${registrationData.username}`);
      return false;
    }

    if (now > otpDetails.expiresAt) {
      addNotification('OTP Expired', 'error', 'The OTP security code expired. Please request a new one.');
      addLog('Authentication Failed', 'error', `Expired OTP entered for ${registrationData.username}`);
      return false;
    }

    addNotification('OTP Verified', 'success', 'Identity confirmed successfully.');
    addLog('OTP Verified', 'security', `${registrationData.username} verified via Telegram`);

    if (otpDetails.isSignUp) {
      // Proceed to Info setup
      setCurrentStep('info');
    } else {
      // For existing users, login directly
      try {
        const response = await fetch(`${MOCK_API_URL}/users?username=${registrationData.username}`);
        const users = await response.json();
        if (users && users.length > 0) {
          const matchedUser = users[0];
          setUser(matchedUser);
          localStorage.setItem('sxs_user', JSON.stringify(matchedUser));
          addLog('User Sign In', 'security', `SSO Session initialized for SXS-ID: ${matchedUser.sxsId}`);
          setCurrentStep('dashboard');
        } else {
          // If no user found in db but OTP validated, register as new
          addNotification('Account Not Found', 'info', 'Directing to registration flow.');
          setCurrentStep('info');
        }
      } catch (e) {
        // Fallback user login
        const fallbackUser = {
          ...registrationData,
          sxsId: generateSxsId(),
          kycStatus: 'approved',
          biometricsSet: true
        };
        setUser(fallbackUser);
        localStorage.setItem('sxs_user', JSON.stringify(fallbackUser));
        setCurrentStep('dashboard');
      }
    }
    return true;
  };

  // Submit User Info
  const submitInfo = (fullName, dob, phone) => {
    setRegistrationData(prev => ({
      ...prev,
      fullName,
      dob,
      phone
    }));
    addLog('Profile Info Set', 'info', `Name: ${fullName}, DOB: ${dob}`);
    setCurrentStep('passcode');
  };

  // Auto-Verification System (AVV) Passcode Validator
  const validatePasscode = (passcode, dob) => {
    if (!/^\d{6}$/.test(passcode)) {
      return { valid: false, reason: 'Passcode must be exactly 6 numeric digits.' };
    }

    // Check simple patterns: sequential or repeating
    const repeats = [/0{6}/, /1{6}/, /2{6}/, /3{6}/, /4{6}/, /5{6}/, /6{6}/, /7{6}/, /8{6}/, /9{6}/];
    for (let r of repeats) {
      if (r.test(passcode)) {
        return { valid: false, reason: 'Passcode is too weak. Repeating digits (e.g. 111111) are rejected.' };
      }
    }

    const sequential = ['123456', '234567', '345678', '456789', '567890', '654321', '765432', '876543', '987654', '098765'];
    if (sequential.includes(passcode)) {
      return { valid: false, reason: 'Passcode is too weak. Sequential digits are rejected.' };
    }

    // Check correlation with Date of Birth
    // Extract year, month, day from YYYY-MM-DD
    if (dob) {
      const parts = dob.split('-'); // [YYYY, MM, DD]
      if (parts.length === 3) {
        const year = parts[0];
        const month = parts[1];
        const day = parts[2];

        if (passcode.includes(year)) {
          return { valid: false, reason: 'Passcode must not contain your birth year.' };
        }
        if (passcode.includes(day + month) || passcode.includes(month + day)) {
          return { valid: false, reason: 'Passcode must not contain your birth day and month.' };
        }
      }
    }

    return { valid: true };
  };

  // Set Passcode
  const submitPasscode = (passcode) => {
    const avv = validatePasscode(passcode, registrationData.dob);
    if (!avv.valid) {
      addNotification('Passcode Rejected (AVV)', 'error', avv.reason);
      addLog('Passcode Rejected', 'security', `AVV violation: ${avv.reason}`);
      return false;
    }

    setRegistrationData(prev => ({ ...prev, passcode }));
    addNotification('Passcode Verified', 'success', 'Secure login passcode initialized.');
    addLog('Passcode Setup Completed', 'security', 'AVV checks passed');
    setCurrentStep('biometrics');
    return true;
  };

  // Set Biometrics
  const submitBiometrics = (success = true) => {
    if (!success) {
      addNotification('Biometric Registry Failed', 'error', 'No response received from credential driver.');
      return false;
    }
    setRegistrationData(prev => ({ ...prev, biometricsSet: true }));
    addNotification('Biometrics Registered', 'success', 'TouchID/FaceID credential profile successfully enrolled.');
    addLog('Biometrics Configured', 'security', 'WebAuthn Mock Certificate generated');
    setCurrentStep('kyc');
    return true;
  };

  // Submit KYC Documents
  const submitKyc = async (selfieFile, idFile) => {
    const kycDetails = {
      submittedAt: new Date().toISOString(),
      selfieName: selfieFile ? selfieFile.name : 'selfie.jpg',
      idName: idFile ? idFile.name : 'government_id.pdf'
    };

    const updatedData = {
      ...registrationData,
      sxsId: generateSxsId(),
      kycStatus: 'pending_review',
      kycDetails
    };

    setRegistrationData(updatedData);
    addNotification('KYC Documents Uploaded', 'info', 'Reviewing information against global compliance registries.');
    addLog('KYC Record Created', 'info', `Selfie: ${kycDetails.selfieName}, ID: ${kycDetails.idName}`);

    // Try posting to JSON Server
    try {
      const postResponse = await fetch(`${MOCK_API_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData)
      });
      const createdUser = await postResponse.json();
      
      // Auto-Approve KYC after 5 seconds to simulate AVV automated processing
      setTimeout(async () => {
        const approvedUser = {
          ...createdUser,
          kycStatus: 'approved'
        };
        setUser(approvedUser);
        localStorage.setItem('sxs_user', JSON.stringify(approvedUser));
        addNotification('KYC Approved', 'success', 'Identity authenticated. Welcome to StanbicX Security.');
        addLog('KYC Compliance Approved', 'security', `Automated registry checks passed for ${approvedUser.sxsId}`);
        setCurrentStep('dashboard');

        // Update JSON Server
        try {
          await fetch(`${MOCK_API_URL}/users/${createdUser.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(approvedUser)
          });
        } catch (err) {}
      }, 5000);

    } catch (e) {
      // Offline fallback
      setTimeout(() => {
        const approvedUser = {
          ...updatedData,
          kycStatus: 'approved'
        };
        setUser(approvedUser);
        localStorage.setItem('sxs_user', JSON.stringify(approvedUser));
        addNotification('KYC Approved', 'success', 'Identity authenticated. Welcome to StanbicX Security.');
        addLog('KYC Compliance Approved', 'security', `Automated registry checks passed for ${approvedUser.sxsId}`);
        setCurrentStep('dashboard');
      }, 5000);
    }

    return true;
  };

  // Logout / Clear session
  const logout = () => {
    localStorage.removeItem('sxs_user');
    setUser(null);
    setRegistrationData({
      username: '',
      fullName: '',
      dob: '',
      phone: '',
      passcode: '',
      biometricsSet: false,
      kycStatus: 'pending_setup',
      kycDetails: null,
      sxsId: '',
      deviceDetails: {
        browser: 'Browser',
        os: 'OS',
        lastSeen: new Date().toLocaleTimeString()
      }
    });
    addLog('SSO Session Ended', 'security', 'User logged out');
    setCurrentStep('login');
  };

  return (
    <SecurityContext.Provider value={{
      user,
      currentStep,
      registrationData,
      otpDetails,
      notifications,
      securityLogs,
      setCurrentStep,
      requestOtp,
      verifyOtp,
      submitInfo,
      validatePasscode,
      submitPasscode,
      submitBiometrics,
      submitKyc,
      logout,
      addNotification,
      addLog
    }}>
      {children}
    </SecurityContext.Provider>
  );
};

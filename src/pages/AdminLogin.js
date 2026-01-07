import axios from 'axios';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api';

const AdminLogin = () => {
  const [credentials, setCredentials] = useState({ id: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showForget, setShowForget] = useState(false);

  // Forgot Password States
  const [forgetEmail, setForgetEmail] = useState('');
  const [forgetPhone, setForgetPhone] = useState('');
  const [countryCode, setCountryCode] = useState('91');
  const [emailOtp, setEmailOtp] = useState('');
  const [mobileOtp, setMobileOtp] = useState('');
  const [generatedEmailOtp, setGeneratedEmailOtp] = useState('');
  const [generatedMobileOtp, setGeneratedMobileOtp] = useState('');
  const [newAdminId, setNewAdminId] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);

  const navigate = useNavigate();

  // Country codes list
  const countryCodes = [
    { code: '91', country: 'IN' },
    { code: '1', country: 'US' },
    { code: '44', country: 'UK' },
    { code: '81', country: 'JP' },
    { code: '86', country: 'CN' },
    { code: '33', country: 'FR' },
    { code: '49', country: 'DE' },
    { code: '39', country: 'IT' },
    { code: '61', country: 'AU' },
  ];

  // ============ LOGIN HANDLER ============
  const handleLogin = async (e) => {
  e.preventDefault();
  try {
    const profileRes = await axios.get(`${API_URL}/profile`);
    const profile = profileRes.data || {};
    
    // Default credentials if profile is empty
    const currentAdminId = profile.adminId || 'kruviz-admin';
    const currentPassword = profile.password || 'kruviz2025';
    
    if (credentials.id === currentAdminId && credentials.password === currentPassword) {
      localStorage.setItem('isAdmin', 'true');
      navigate('/dashboard');
    } else {
      alert(`Invalid credentials!\n\nAdmin ID: ${currentAdminId}\nPassword: ${currentPassword}`);
    }
  } catch (error) {
    console.error('Login error:', error);
    // Fallback to default credentials
    if (credentials.id === 'kruviz-admin' && credentials.password === 'kruviz2025') {
      localStorage.setItem('isAdmin', 'true');
      navigate('/dashboard');
    } 
    /*else {
      alert('Invalid ID or Password. Try: kruviz-admin / kruviz2025');
    }*/
  }
};


  // ============ FORGOT PASSWORD HANDLERS ============
  const handleSendOtp = async () => {
    if (!forgetEmail.trim() || !forgetPhone.trim()) {
      alert('Please enter both email and phone number');
      return;
    }

    try {
      const profileRes = await axios.get(`${API_URL}/profile`);
      const profile = profileRes.data || {};

      const profileEmail = profile.email;
      const profilePhone = profile.mobile;

      if (forgetEmail !== profileEmail) {
        alert('Email does not match your profile email.');
        return;
      }

      if (forgetPhone !== profilePhone) {
        alert('Phone number does not match your profile phone.');
        return;
      }

      const emailOtpVal = Math.floor(100000 + Math.random() * 900000).toString();
      const mobileOtpVal = Math.floor(100000 + Math.random() * 900000).toString();

      setGeneratedEmailOtp(emailOtpVal);
      setGeneratedMobileOtp(mobileOtpVal);
      setOtpSent(true);

      alert(`✉️ Email OTP: ${emailOtpVal}\n\n📱 Mobile OTP: ${mobileOtpVal}\n\nEnter both to verify`);
    } catch (error) {
      console.error('Error sending OTP:', error);
      alert('Error verifying email/phone. Make sure they match your profile.');
    }
  };

  const handleVerifyOtp = () => {
    if (!emailOtp.trim() || !mobileOtp.trim()) {
      alert('Please enter both Email OTP and Mobile OTP');
      return;
    }

    if (emailOtp !== generatedEmailOtp) {
      alert('Invalid Email OTP');
      return;
    }

    if (mobileOtp !== generatedMobileOtp) {
      alert('Invalid Mobile OTP');
      return;
    }

    setOtpVerified(true);
    alert('✅ OTP Verified! Now set your new Admin ID and Password');
  };

  const handleResetPassword = async () => {
    if (!newAdminId.trim()) {
      alert('Please enter new Admin ID');
      return;
    }

    if (!newPassword.trim()) {
      alert('Please enter new password');
      return;
    }

    try {
      const profileRes = await axios.get(`${API_URL}/profile`);
      const profile = profileRes.data || {};

      const updatedProfile = {
        ...profile,
        adminId: newAdminId,
        password: newPassword
      };

      await axios.post(`${API_URL}/profile`, updatedProfile);
      alert('✅ Password and Admin ID reset successfully! You can now login with your new credentials.');

      // Reset form
      setShowForget(false);
      setOtpSent(false);
      setOtpVerified(false);
      setForgetEmail('');
      setForgetPhone('');
      setEmailOtp('');
      setMobileOtp('');
      setNewAdminId('');
      setNewPassword('');
      setCountryCode('91');
    } catch (error) {
      console.error('Error resetting password:', error);
      alert('Error resetting password');
    }
  };

  const handleBackFromOtp = () => {
    setOtpSent(false);
    setEmailOtp('');
    setMobileOtp('');
    setGeneratedEmailOtp('');
    setGeneratedMobileOtp('');
  };

  const handleCloseModal = () => {
    setShowForget(false);
    setOtpSent(false);
    setOtpVerified(false);
    setForgetEmail('');
    setForgetPhone('');
    setEmailOtp('');
    setMobileOtp('');
    setNewAdminId('');
    setNewPassword('');
    setGeneratedEmailOtp('');
    setGeneratedMobileOtp('');
    setCountryCode('91');
  };

  // ============ RENDER ============
  return (
    <div style={{ backgroundColor: 'rgb(18, 27, 80)', height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      {/* LOGIN FORM */}
      <form onSubmit={handleLogin} style={{ position: 'relative', background: 'white', padding: '40px', borderRadius: '10px', minWidth: '320px' }}>
        <button type="button" onClick={() => navigate('/')} style={{ position: 'absolute', top: '10px', right: '12px', background: 'transparent', border: 'none', fontSize: '20px', cursor: 'pointer' }}>
          ✕
        </button>

        <h2 style={{ marginBottom: '20px' }}>Kruviz Admin Access</h2>

        <input
          type="text"
          placeholder="Admin ID"
          value={credentials.id}
          onChange={(e) => setCredentials({ ...credentials, id: e.target.value })}
          style={{ display: 'block', margin: '10px 0', padding: '10px', width: '100%', boxSizing: 'border-box', border: '1px solid #ddd', borderRadius: '5px' }}
        />

        <div style={{ position: 'relative', margin: '10px 0' }}>
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            value={credentials.password}
            onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
            style={{
              display: 'block',
              width: '100%',
              padding: '12px 45px 12px 12px',
              boxSizing: 'border-box',
              border: '1px solid #ddd',
              borderRadius: '5px',
              fontSize: '14px'
            }}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '16px',
              padding: '0 5px'
            }}
          >
            {showPassword ? '🙈' : '👁️'}
          </button>
        </div>

        <button type="submit" style={{ background: 'rgb(24, 39, 80)', color: 'white', padding: '10px 20px', border: 'none', cursor: 'pointer', marginTop: '10px', width: '100%', borderRadius: '5px' }}>
          Login
        </button>

        <p style={{ textAlign: 'center', marginTop: '15px' }}>
          <button type="button" onClick={() => setShowForget(true)} style={{ background: 'none', border: 'none', color: 'rgb(24, 39, 80)', cursor: 'pointer', textDecoration: 'underline', fontSize: '14px' }}>
            Forgot Password?
          </button>
        </p>
      </form>

      {/* FORGOT PASSWORD MODAL */}
      {showForget && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', padding: '30px', borderRadius: '10px', maxWidth: '400px', width: '90%', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ marginBottom: '20px' }}>
              {!otpSent ? 'Forgot Password' : !otpVerified ? 'Verify OTP' : 'Reset Credentials'}
            </h3>

            {/* STEP 1: EMAIL & PHONE */}
            {!otpSent ? (
              <>
                <input
                  type="email"
                  placeholder="Enter your admin email"
                  value={forgetEmail}
                  onChange={(e) => setForgetEmail(e.target.value)}
                  style={{ display: 'block', width: '100%', margin: '10px 0', padding: '10px', boxSizing: 'border-box', border: '1px solid #ddd', borderRadius: '5px' }}
                />

                <div style={{ display: 'flex', gap: '8px', margin: '10px 0' }}>
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    style={{
                      width: '120px',
                      padding: '10px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      backgroundColor: '#f9f9f9',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    {countryCodes.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.country} +{item.code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    placeholder="Phone Number (10 digits)"
                    value={forgetPhone}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setForgetPhone(value);
                    }}
                    maxLength="10"
                    style={{
                      flex: 1,
                      padding: '10px',
                      border: '1px solid #ddd',
                      borderRadius: '4px'
                    }}
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSendOtp}
                  style={{ display: 'block', width: '100%', margin: '15px 0', padding: '10px', background: 'rgb(24, 39, 80)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '14px' }}
                >
                  Send OTP
                </button>
              </>
            ) : !otpVerified ? (
              <>
                {/* STEP 2: OTP VERIFICATION */}
                <div style={{ background: '#f0f8ff', padding: '10px', borderRadius: '5px', marginBottom: '15px', fontSize: '13px' }}>
                  ✉️ Check your email for OTP<br />
                  📱 Check your phone for OTP
                </div>

                <input
                  type="text"
                  placeholder="Enter Email OTP"
                  value={emailOtp}
                  onChange={(e) => setEmailOtp(e.target.value)}
                  style={{ display: 'block', width: '100%', margin: '10px 0', padding: '10px', boxSizing: 'border-box', border: '1px solid #ddd', borderRadius: '5px' }}
                />

                <input
                  type="text"
                  placeholder="Enter Mobile OTP"
                  value={mobileOtp}
                  onChange={(e) => setMobileOtp(e.target.value)}
                  style={{ display: 'block', width: '100%', margin: '10px 0', padding: '10px', boxSizing: 'border-box', border: '1px solid #ddd', borderRadius: '5px' }}
                />

                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  style={{ display: 'block', width: '100%', margin: '15px 0', padding: '10px', background: 'rgb(24, 39, 80)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '14px' }}
                >
                  Verify OTP
                </button>

                <button
                  type="button"
                  onClick={handleBackFromOtp}
                  style={{ display: 'block', width: '100%', margin: '5px 0', padding: '8px', background: 'white', color: 'rgb(24, 39, 80)', border: '1px solid rgb(24, 39, 80)', borderRadius: '5px', cursor: 'pointer', fontSize: '14px' }}
                >
                  ← Back
                </button>
              </>
            ) : (
              <>
                {/* STEP 3: RESET ADMIN ID & PASSWORD */}
                <div style={{ background: '#f0f8ff', padding: '10px', borderRadius: '5px', marginBottom: '15px', fontSize: '13px', color: 'green' }}>
                  ✅ OTP Verified Successfully!
                </div>

                <input
                  type="text"
                  placeholder="New Admin ID"
                  value={newAdminId}
                  onChange={(e) => setNewAdminId(e.target.value)}
                  style={{ display: 'block', width: '100%', margin: '10px 0', padding: '10px', boxSizing: 'border-box', border: '1px solid #ddd', borderRadius: '5px' }}
                />

                <div style={{ position: 'relative', margin: '10px 0' }}>
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    placeholder="New Password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    style={{
                      display: 'block',
                      width: '100%',
                      padding: '12px 45px 12px 12px',
                      boxSizing: 'border-box',
                      border: '1px solid #ddd',
                      borderRadius: '5px',
                      fontSize: '14px'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '16px',
                      padding: '0 5px'
                    }}
                  >
                    {showNewPassword ? '🙈' : '👁️'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleResetPassword}
                  style={{ display: 'block', width: '100%', margin: '15px 0', padding: '10px', background: 'rgb(24, 39, 80)', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '14px' }}
                >
                  Reset & Save
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleCloseModal}
              style={{ display: 'block', width: '100%', margin: '15px 0 0 0', padding: '10px', background: '#f0f0f0', color: '#333', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '14px' }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLogin;

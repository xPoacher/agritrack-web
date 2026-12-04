import React, { useState, useEffect } from 'react';
import { Lock, Mail, Building, Key, Eye, EyeOff } from 'lucide-react';
import { api } from './api';
import BuyerPortal from './components/BuyerPortal';
import AdminOverview from './components/AdminOverview';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [userProfile, setUserProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('userProfile')) || null;
    } catch {
      return null;
    }
  });

  const [view, setView] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [code, setCode] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const onUnauthorized = () => {
      setToken('');
      setUserProfile(null);
      setView('login');
      setMessage({ type: 'error', text: 'Session expired. Please sign in again.' });
    };
    window.addEventListener('agritrack:unauthorized', onUnauthorized);
    return () => window.removeEventListener('agritrack:unauthorized', onUnauthorized);
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      await api.post('/auth/register', { email, password, companyName });
      window.alert('Registration successful. Enter the code sent to your email.');
      setCode('');
      setView('verify-register');
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Registration failed' });
    }
  };

  const handleVerifyRegistration = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      await api.post('/auth/verify-registration', { email, code });
      window.alert('Verification complete! You can now log in.');
      setPassword('');
      setView('login');
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Invalid registration code' });
    }
  };

  const handleLoginAttempt = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.data.requires2FA) {
        setMessage({ type: 'success', text: 'Credentials valid. Check your email for the login code.' });
        setCode('');
        setView('verify-login');
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Invalid credentials' });
    }
  };

  const handleVerifyLogin = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      const response = await api.post('/auth/verify-login', { email, code });
      const accessToken = response.data.access_token;
      const profile = {
        email,
        companyName: response.data.companyName,
        role: response.data.role || 'buyer',
      };

      localStorage.setItem('token', accessToken);
      localStorage.setItem('userProfile', JSON.stringify(profile));
      setToken(accessToken);
      setUserProfile(profile);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Invalid login code' });
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      const response = await api.post('/auth/forgot-password', { email });
      setMessage({
        type: 'success',
        text: response.data?.message || 'Reset code sent to your email.',
      });
      setCode('');
      setNewPassword('');
      setView('reset-password');
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Unable to send password reset code',
      });
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      const response = await api.post('/auth/reset-password', {
        email,
        code,
        newPassword,
      });
      setMessage({
        type: 'success',
        text: response.data?.message || 'Password reset successful. You can now log in.',
      });
      setPassword('');
      setNewPassword('');
      setCode('');
      setView('login');
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to reset password',
      });
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setToken('');
    setUserProfile(null);
    setView('login');
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-[#F1F8E9] flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-md border border-[#C8E6C9] max-w-md w-full">
          <h1 className="text-3xl font-bold text-[#1B5E20] text-center mb-6">AgriTrack Portal</h1>

          {message.text && (
            <div
              className={`px-4 py-3 rounded-lg text-sm mb-4 border ${
                message.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-green-50 border-green-200 text-green-700'
              }`}
            >
              {message.text}
            </div>
          )}

          {view === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#424242] mb-1">Company Name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-[#A5D6A7] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E7D32]"
                  />
                  <Building className="absolute left-3 top-2.5 text-[#757575]" size={18} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#424242] mb-1">Email</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-[#A5D6A7] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E7D32]"
                  />
                  <Mail className="absolute left-3 top-2.5 text-[#757575]" size={18} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#424242] mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2 border border-[#A5D6A7] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E7D32]"
                  />
                  <Lock className="absolute left-3 top-2.5 text-[#757575]" size={18} />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-[#757575] hover:text-[#424242]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-[#795548] text-white py-2.5 rounded-lg font-bold hover:bg-[#5D4037]"
              >
                Register Company
              </button>
              <p className="text-center text-sm mt-4">
                Already registered?{' '}
                <button type="button" onClick={() => setView('login')} className="text-[#2E7D32] font-bold">
                  Login
                </button>
              </p>
            </form>
          )}

          {view === 'login' && (
            <form onSubmit={handleLoginAttempt} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#424242] mb-1">Email</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-[#A5D6A7] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E7D32]"
                  />
                  <Mail className="absolute left-3 top-2.5 text-[#757575]" size={18} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-sm font-semibold text-[#424242]">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setMessage({ type: '', text: '' });
                      setView('forgot-password');
                    }}
                    className="text-xs font-semibold text-[#2E7D32] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2 border border-[#A5D6A7] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E7D32]"
                  />
                  <Lock className="absolute left-3 top-2.5 text-[#757575]" size={18} />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-[#757575] hover:text-[#424242]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-[#2E7D32] text-white py-2.5 rounded-lg font-bold hover:bg-[#1B5E20]"
              >
                Secure Login
              </button>
              <p className="text-center text-sm mt-4 text-[#424242]">
                New buyer?{' '}
                <button type="button" onClick={() => setView('register')} className="text-[#2E7D32] font-bold">
                  Register here
                </button>
              </p>
            </form>
          )}

          {view === 'forgot-password' && (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#424242] mb-1">Account Email</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full pl-10 pr-4 py-2 border border-[#A5D6A7] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E7D32]"
                  />
                  <Mail className="absolute left-3 top-2.5 text-[#757575]" size={18} />
                </div>
                <p className="text-xs text-[#757575] mt-2">
                  We will send a 6-digit password reset code to your email.
                </p>
              </div>
              <button
                type="submit"
                className="w-full bg-[#2E7D32] text-white py-2.5 rounded-lg font-bold hover:bg-[#1B5E20]"
              >
                Send Reset Code
              </button>
              <button
                type="button"
                onClick={() => {
                  setMessage({ type: '', text: '' });
                  setView('login');
                }}
                className="w-full mt-2 text-[#757575] text-sm hover:text-[#424242]"
              >
                Back to Login
              </button>
            </form>
          )}

          {view === 'reset-password' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#424242] mb-1">6-Digit Reset Code</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="000000"
                    className="w-full pl-10 pr-4 py-2 border border-[#A5D6A7] rounded-lg tracking-widest font-mono text-center text-xl focus:outline-none focus:ring-2 focus:ring-[#2E7D32]"
                  />
                  <Key className="absolute left-3 top-3 text-[#757575]" size={18} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#424242] mb-1">New Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2 border border-[#A5D6A7] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E7D32]"
                  />
                  <Lock className="absolute left-3 top-2.5 text-[#757575]" size={18} />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-[#757575] hover:text-[#424242]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-[#2E7D32] text-white py-2.5 rounded-lg font-bold hover:bg-[#1B5E20]"
              >
                Update Password
              </button>
              <button
                type="button"
                onClick={() => {
                  setMessage({ type: '', text: '' });
                  setView('login');
                }}
                className="w-full mt-2 text-[#757575] text-sm hover:text-[#424242]"
              >
                Cancel
              </button>
            </form>
          )}

          {(view === 'verify-register' || view === 'verify-login') && (
            <form
              onSubmit={view === 'verify-register' ? handleVerifyRegistration : handleVerifyLogin}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-semibold text-[#424242] mb-1">6-Digit Code</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="000000"
                    className="w-full pl-10 pr-4 py-2 border border-[#A5D6A7] rounded-lg tracking-widest font-mono text-center text-xl focus:outline-none focus:ring-2 focus:ring-[#2E7D32]"
                  />
                  <Key className="absolute left-3 top-3 text-[#757575]" size={18} />
                </div>
                <p className="text-xs text-[#757575] mt-2 text-center">
                  {view === 'verify-register'
                    ? 'Check your email for the account verification code.'
                    : 'Check your email for the login security code.'}
                </p>
              </div>
              <button
                type="submit"
                className="w-full bg-[#2E7D32] text-white py-2.5 rounded-lg font-bold hover:bg-[#1B5E20]"
              >
                {view === 'verify-register' ? 'Verify Account' : 'Authenticate & Login'}
              </button>
              <button
                type="button"
                onClick={() => setView('login')}
                className="w-full mt-2 text-[#757575] text-sm hover:text-[#424242]"
              >
                Cancel
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  if (userProfile?.role === 'admin') {
    return (
      <AdminOverview
        buyerEmail={userProfile?.email}
        buyerToken={token}
        companyName={userProfile?.companyName}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <BuyerPortal
      buyerEmail={userProfile?.email}
      buyerToken={token}
      companyName={userProfile?.companyName}
      onLogout={handleLogout}
    />
  );
}

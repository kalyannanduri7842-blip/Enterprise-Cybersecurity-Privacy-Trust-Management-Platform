import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Lock, KeyRound, MailCheck, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { apiClient } from '../services/api';
import { setSession } from '../store/authSlice';

const DEMO_ACCOUNTS = [
  { role: 'SUPER_ADMIN', label: 'Super Admin', email: 'superadmin@securevault.demo', desc: 'Global policies, users, roles & SOC analytics' },
  { role: 'SECURITY_ADMIN', label: 'Security Admin', email: 'secadmin@securevault.demo', desc: 'Alerts, incidents, policies & session monitoring' },
  { role: 'REGULAR_USER', label: 'Regular User', email: 'user@securevault.demo', desc: 'AES-256-GCM Password Vault (Master: VaultMaster@2026)' },
  { role: 'SECURITY_AUDITOR', label: 'Security Auditor', email: 'auditor@securevault.demo', desc: 'Read-only audit trail, hash chain verify & CSV export' },
];

export const LoginPage: React.FC = () => {
  const dispatch = useDispatch();
  const [tab, setTab] = useState<'login' | 'register' | 'recover'>('login');
  const [email, setEmail] = useState('user@securevault.demo');
  const [password, setPassword] = useState('SecureVault@1234');
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [recoveryToken, setRecoveryToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [verifyToken, setVerifyToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const res = await apiClient.post('/auth/login', { email, password, mfaCode: mfaRequired ? mfaCode : undefined });
      const data = res.data?.data;
      if (data?.mfaRequired) {
        setMfaRequired(true);
        setNotice('MFA is enabled for this account. Enter your verification code or backup code.');
      } else if (data?.accessToken) {
        dispatch(setSession({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          sessionUid: data.sessionUid,
          user: data.user,
        }));
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const res = await apiClient.post('/auth/register', { fullName, email, password, department, jobTitle: 'Security Member' });
      const token = res.data?.data?.verificationTokenPreview || '';
      setVerifyToken(token);
      setNotice(`Registered successfully! Verification token preview: ${token}. Verify below or sign in.`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmail = async () => {
    setError('');
    try {
      await apiClient.post('/auth/verify-email', { token: verifyToken });
      setNotice('Email verified successfully. You can now sign in.');
      setTab('login');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Verification failed.');
    }
  };

  const handleForgot = async () => {
    setError('');
    try {
      const res = await apiClient.post('/auth/forgot-password', { email });
      const preview = res.data?.data?.resetTokenPreview;
      if (preview) setRecoveryToken(preview);
      setNotice(res.data?.data?.message || 'Reset workflow initiated.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Unable to initiate password reset.');
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiClient.post('/auth/reset-password', { token: recoveryToken, newPassword });
      setNotice('Password reset complete. Sign in with your new password.');
      setTab('login');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Password reset failed.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-950/30 via-slate-950 to-slate-950">
      <div className="w-full max-w-5xl grid md:grid-cols-5 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">SECUREVAULT</h1>
                <p className="text-xs text-slate-400">Enterprise Cybersecurity & Trust</p>
              </div>
            </div>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Defense-in-depth platform featuring AES-256-GCM Password Vault, SSRF-safe Phishing URL Scanner, Refresh-Token Reuse Detection, and Hash-Chained Audit Logging.
            </p>
            <div className="text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-2">
              1-Click Role Demo Accounts
            </div>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => {
                    setTab('login');
                    setEmail(acc.email);
                    setPassword('SecureVault@1234');
                    setMfaRequired(false);
                    setError('');
                  }}
                  className={`w-full text-left p-3 rounded-xl border transition ${
                    email === acc.email
                      ? 'bg-cyan-500/10 border-cyan-500/50'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-100">{acc.label}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">{acc.role}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{acc.email}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{acc.desc}</div>
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400">
            Default demo password: <code className="text-cyan-300">SecureVault@1234</code>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:col-span-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 md:p-8"
        >
          <div className="flex gap-2 mb-6 border-b border-slate-800 pb-3">
            {[
              { id: 'login', label: 'Sign In' },
              { id: 'register', label: 'Register' },
              { id: 'recover', label: 'Recovery & Verify' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => { setTab(t.id as any); setError(''); setNotice(''); }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                  tab === t.id ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {notice && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Enterprise Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm focus:border-cyan-400 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm focus:border-cyan-400 outline-none"
                />
              </div>
              {mfaRequired && (
                <div>
                  <label className="block text-xs font-medium text-cyan-300 mb-1">MFA Verification / Backup Code</label>
                  <input
                    type="text"
                    required
                    placeholder="6-digit code or backup code"
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-cyan-500/60 text-sm outline-none"
                  />
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
              >
                <Lock className="w-4 h-4" />
                {loading ? 'Verifying Credentials...' : 'Authenticate Securely'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Full Name</label>
                  <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Department</label>
                  <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Work Email</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Password (min 10 chars)</label>
                <input type="password" required minLength={10} value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
              </div>
              <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-sm">
                Create Regular User Account
              </button>
              {verifyToken && (
                <div className="pt-2 flex gap-2">
                  <input type="text" value={verifyToken} onChange={(e) => setVerifyToken(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono" />
                  <button type="button" onClick={handleVerifyEmail} className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-semibold flex items-center gap-1">
                    <MailCheck className="w-3.5 h-3.5" /> Verify Email
                  </button>
                </div>
              )}
            </form>
          )}

          {tab === 'recover' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="Account email" className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                <button type="button" onClick={handleForgot} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold flex items-center gap-1">
                  <KeyRound className="w-3.5 h-3.5" /> Request Reset
                </button>
              </div>
              <form onSubmit={handleReset} className="space-y-3 pt-2 border-t border-slate-800">
                <input type="text" required placeholder="Reset Token" value={recoveryToken} onChange={(e) => setRecoveryToken(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono" />
                <input type="password" required minLength={10} placeholder="New Password (min 10 chars)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm" />
                <button type="submit" className="w-full py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-sm">
                  Reset Password & Revoke Tokens
                </button>
              </form>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

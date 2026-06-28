import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Lock, KeyRound, ArrowLeft } from 'lucide-react';
import api from '../utils/api';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import GlassCard from '../components/ui/GlassCard';
import DarkModeToggle from '../components/DarkModeToggle';

const ForgotPassword = () => {
  const [formData, setFormData] = useState({ email: '', newPassword: '', confirmNewPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.newPassword || !formData.confirmNewPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (formData.newPassword !== formData.confirmNewPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (formData.newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', {
        email: formData.email,
        newPassword: formData.newPassword
      });
      if (res.data.success) {
        setSuccess('Password updated successfully! You can now log in.');
        setFormData({ email: '', newPassword: '', confirmNewPassword: '' });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password. Please check the email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-darkBg flex items-center justify-center p-6 relative overflow-hidden transition-colors duration-300">
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-emerald-500/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />

      <div className="absolute top-6 left-6 right-6 flex justify-between items-center z-20">
        <Link to="/login" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors text-sm font-bold">
          <ArrowLeft className="h-4 w-4" /> Back to Login
        </Link>
        <DarkModeToggle />
      </div>

      <div className="w-full max-w-md relative z-10">
        <GlassCard className="p-8 border border-slate-200/60 dark:border-darkBg-border/60">
          <div className="flex flex-col gap-6">
            <div className="text-center flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white font-black text-2xl shadow-md shadow-emerald-500/25">
                R
              </div>
              <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight mt-3">Reset Password</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                Enter your email address and type a new password.
              </p>
            </div>

            {error && (
              <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-semibold text-center">
                {error}
              </div>
            )}

            {success && (
              <div className="px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold text-center">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input
                label="Registered Email"
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
                required
                icon={Mail}
              />
              <Input
                label="New Password"
                id="newPassword"
                type="password"
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                required
                icon={Lock}
              />
              <Input
                label="Confirm New Password"
                id="confirmNewPassword"
                type="password"
                name="confirmNewPassword"
                value={formData.confirmNewPassword}
                onChange={handleChange}
                placeholder="Confirm password"
                required
                icon={Lock}
              />

              <Button
                type="submit"
                variant="primary"
                loading={loading}
                className="w-full mt-2 py-3.5 font-bold"
              >
                Reset Password
              </Button>
            </form>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default ForgotPassword;

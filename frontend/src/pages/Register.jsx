import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, UserPlus, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import GlassCard from '../components/ui/GlassCard';
import DarkModeToggle from '../components/DarkModeToggle';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    const result = await register(formData.name, formData.email, formData.password);
    setLoading(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-darkBg flex items-center justify-center p-6 relative overflow-hidden transition-colors duration-300">
      {/* Background glow assets */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-emerald-500/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />

      {/* Floating tools bar */}
      <div className="absolute top-6 left-6 right-6 flex justify-between items-center z-20">
        <Link to="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors text-sm font-bold">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>
        <DarkModeToggle />
      </div>

      <div className="w-full max-w-md relative z-10">
        <GlassCard className="p-8 border border-slate-200/60 dark:border-darkBg-border/60">
          <div className="flex flex-col gap-6">
            {/* Branding & Header */}
            <div className="text-center flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white font-black text-2xl shadow-md shadow-emerald-500/25">
                R
              </div>
              <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight mt-3">Create Account</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                Join ResumeIQ and optimize your resume today.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-semibold text-center">
                {error}
              </div>
            )}

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input
                label="Full Name"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                required
                icon={User}
              />
              <Input
                label="Email Address"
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
                label="Password"
                id="password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="At least 6 characters"
                required
                icon={Lock}
              />
              <Input
                label="Confirm Password"
                id="confirmPassword"
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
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
                Sign Up
              </Button>
            </form>

            <hr className="border-slate-100 dark:border-darkBg-border/40" />

            {/* Login redirection */}
            <div className="text-center text-xs text-slate-500 dark:text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400">
                Sign In
              </Link>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Register;

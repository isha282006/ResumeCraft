import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import GlassCard from '../components/ui/GlassCard';
import DarkModeToggle from '../components/DarkModeToggle';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    const result = await login(formData.email, formData.password);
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

      <motion_div
        className="w-full max-w-md relative z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <GlassCard className="p-8 sm:p-10 border border-slate-200/60 dark:border-darkBg-border/60">
          <div className="flex flex-col gap-6">
            {/* Branding & Header */}
            <div className="text-center flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white font-black text-2xl shadow-md shadow-emerald-500/25">
                R
              </div>
              <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight mt-3">Welcome Back</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                Log in to analyze resumes and track ATS scores.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-semibold text-center">
                {error}
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input
                label="Email Address"
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                icon={Mail}
              />
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label htmlFor="password" className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                    Password
                  </label>
                  <Link to="/forgot-password" className="text-xs font-bold text-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400">
                    Forgot?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  icon={Lock}
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                loading={loading}
                className="w-full mt-2 py-3.5 font-bold"
              >
                Sign In
              </Button>
            </form>

            <hr className="border-slate-100 dark:border-darkBg-border/40" />

            {/* Register redirection */}
            <div className="text-center text-xs text-slate-500 dark:text-slate-400">
              Don't have an account?{' '}
              <Link to="/register" className="font-bold text-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400">
                Sign Up Free
              </Link>
            </div>
          </div>
        </GlassCard>
      </motion_div>
    </div>
  );
};

// Simple helper component to mock framer-motion container without loading issues
const motion_div = ({ children, className, initial, animate, transition }) => {
  return <div className={className}>{children}</div>;
};

export default Login;

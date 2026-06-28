import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import DarkModeToggle from '../DarkModeToggle';

const Navbar = ({ onMenuClick, isDashboard = false }) => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleScroll = (id) => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      // Wait for navigation
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav
      className={`
        sticky top-0 z-30 w-full 
        transition-all duration-200
        ${isDashboard 
          ? 'glass-nav-light dark:glass-nav-dark h-16 px-6 flex items-center justify-between' 
          : 'glass-nav-light dark:glass-nav-dark h-20 px-6 md:px-12 flex items-center justify-between'
        }
      `}
    >
      {/* Dashboard Toggle / Branding */}
      <div className="flex items-center gap-4">
        {isDashboard && (
          <button
            onClick={onMenuClick}
            type="button"
            className="p-2 -ml-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-darkBg-card md:hidden focus:outline-none"
          >
            <Menu className="h-6 w-6" />
          </button>
        )}
        
        {!isDashboard && (
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white font-black text-xl shadow-md shadow-emerald-500/25">
              R
            </div>
            <span className="font-bold text-2xl tracking-tight text-slate-800 dark:text-white">
              Resume<span className="text-emerald-500">IQ</span>
            </span>
          </Link>
        )}
      </div>

      {/* Center Links (Public Views Only) */}
      {!isDashboard && (
        <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600 dark:text-slate-300">
          <button onClick={() => handleScroll('hero')} className="hover:text-emerald-500 transition-colors">Home</button>
          <button onClick={() => handleScroll('features')} className="hover:text-emerald-500 transition-colors">Features</button>
          <button onClick={() => handleScroll('how-it-works')} className="hover:text-emerald-500 transition-colors">How It Works</button>
          <button onClick={() => handleScroll('templates-preview')} className="hover:text-emerald-500 transition-colors">Templates</button>
          <button onClick={() => handleScroll('pricing')} className="hover:text-emerald-500 transition-colors">Pricing</button>
        </div>
      )}

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        <DarkModeToggle />

        {/* Dashboard Session Profile Header */}
        {isDashboard ? (
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block text-xs font-semibold text-slate-400">
              Welcome back, <span className="text-slate-800 dark:text-slate-100">{user?.name}</span>
            </span>
            <div className="w-9.5 h-9.5 rounded-full bg-emerald-500 text-white font-extrabold flex items-center justify-center border-2 border-emerald-500/20 shadow-sm">
              {user?.name ? user.name[0].toUpperCase() : 'U'}
            </div>
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard">
                  <button className="gradient-btn-primary px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2">
                    Go to Dashboard <ArrowRight className="h-4 w-4" />
                  </button>
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-bold text-slate-600 hover:text-emerald-500 dark:text-slate-300 dark:hover:text-emerald-400 px-4 py-2">
                  Login
                </Link>
                <Link to="/register">
                  <button className="gradient-btn-primary px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-1.5">
                    Analyze Resume <Sparkles className="h-4 w-4 fill-white/20" />
                  </button>
                </Link>
              </>
            )}
          </div>
        )}

        {/* Mobile Hamburger Toggle */}
        {!isDashboard && (
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            type="button"
            className="p-2 -mr-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-darkBg-card md:hidden focus:outline-none"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        )}
      </div>

      {/* Mobile Drawer (Public Views Only) */}
      {!isDashboard && mobileMenuOpen && (
        <div className="absolute top-20 left-0 right-0 p-6 border-b border-slate-200 dark:border-darkBg-border bg-white dark:bg-darkBg flex flex-col gap-4 shadow-xl z-50 md:hidden animate-fade-in">
          <button onClick={() => handleScroll('hero')} className="text-left py-2 font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-500">Home</button>
          <button onClick={() => handleScroll('features')} className="text-left py-2 font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-500">Features</button>
          <button onClick={() => handleScroll('how-it-works')} className="text-left py-2 font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-500">How It Works</button>
          <button onClick={() => handleScroll('templates-preview')} className="text-left py-2 font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-500">Templates</button>
          <button onClick={() => handleScroll('pricing')} className="text-left py-2 font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-500">Pricing</button>
          <hr className="border-slate-100 dark:border-darkBg-border" />
          {isAuthenticated ? (
            <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}>
              <button className="w-full gradient-btn-primary py-3 rounded-xl font-bold flex items-center justify-center gap-2">
                Dashboard <ArrowRight className="h-4 w-4" />
              </button>
            </Link>
          ) : (
            <div className="flex flex-col gap-3">
              <Link to="/login" className="w-full" onClick={() => setMobileMenuOpen(false)}>
                <button className="w-full border border-slate-200 dark:border-darkBg-border text-slate-700 dark:text-slate-300 py-3 rounded-xl font-bold">
                  Login
                </button>
              </Link>
              <Link to="/register" className="w-full" onClick={() => setMobileMenuOpen(false)}>
                <button className="w-full gradient-btn-primary py-3 rounded-xl font-bold">
                  Get Started
                </button>
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;

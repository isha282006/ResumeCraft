import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UploadCloud,
  History,
  FileText,
  PieChart,
  Bookmark,
  User,
  Settings,
  LogOut,
  ShieldCheck,
  Crown
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout, isAdmin } = useAuth();
  const { darkMode } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/analyze', label: 'Analyze Resume', icon: UploadCloud },
    { to: '/history', label: 'Resume History', icon: History },
    { to: '/templates', label: 'Templates', icon: FileText },
    { to: '/reports', label: 'Reports', icon: PieChart },
    { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
    { to: '/profile', label: 'Profile', icon: User },
    { to: '/settings', label: 'Settings', icon: Settings }
  ];

  const activeClass = ({ isActive }) => `
    flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all duration-200
    ${isActive
      ? 'bg-gradient-to-r from-emerald-500/20 to-emerald-600/10 text-emerald-600 dark:from-emerald-500/15 dark:to-transparent dark:text-emerald-400 border-l-4 border-emerald-500 shadow-sm'
      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-darkBg-card hover:text-slate-800 dark:hover:text-slate-200'
    }
  `;

  return (
    <aside
      className={`
        fixed top-0 bottom-0 left-0 z-40 
        w-64 
        border-r border-slate-200 dark:border-darkBg-border
        bg-white dark:bg-darkBg
        flex flex-col justify-between
        transition-transform duration-300 ease-in-out
        md:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}
    >
      {/* Brand Header */}
      <div className="h-16 px-6 border-b border-slate-100 dark:border-darkBg-border flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white font-extrabold text-lg shadow-md shadow-emerald-500/25">
          R
        </div>
        <span className="font-bold text-xl tracking-tight text-slate-800 dark:text-white">
          Resume<span className="text-emerald-500">IQ</span>
        </span>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-1.5">
        {navItems.map((item, idx) => (
          <NavLink key={idx} to={item.to} className={activeClass} onClick={toggleSidebar}>
            <item.icon className="h-5 w-5 flex-shrink-0" />
            {item.label}
          </NavLink>
        ))}

        {/* Admin Navigation */}
        {isAdmin && (
          <NavLink to="/admin" className={activeClass} onClick={toggleSidebar}>
            <ShieldCheck className="h-5 w-5 flex-shrink-0 text-amber-500" />
            Admin Panel
          </NavLink>
        )}
      </div>

      {/* Sidebar Footer Widget */}
      <div className="p-4 border-t border-slate-100 dark:border-darkBg-border flex flex-col gap-4">
        {/* Upgrade Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-400/5 dark:from-emerald-500/5 dark:to-transparent border border-emerald-500/15 flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <Crown className="h-4 w-4 fill-emerald-500/20" />
            <span className="text-xs font-bold uppercase tracking-wider">Upgrade to Pro</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Unlock advanced ATS role checking, comparisons, and custom exports.
          </p>
          <button className="w-full py-2 px-3 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-white rounded-xl text-xs font-bold transition-all duration-200">
            Upgrade Now
          </button>
        </div>

        {/* Logout Link */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3.5 w-full px-4 py-3 rounded-xl text-sm font-semibold tracking-wide text-red-500 hover:bg-red-500/5 dark:hover:bg-red-500/10 transition-all duration-200"
        >
          <LogOut className="h-5 w-5 flex-shrink-0" />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

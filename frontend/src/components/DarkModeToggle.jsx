import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const DarkModeToggle = ({ className = '' }) => {
  const { darkMode, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className={`
        p-2.5 
        rounded-xl 
        border 
        border-slate-200 
        bg-white/40 
        hover:bg-slate-50 
        dark:border-darkBg-border 
        dark:bg-darkBg-card/40 
        dark:hover:bg-darkBg-card
        text-slate-600 
        dark:text-slate-300 
        transition-all 
        duration-200
        focus:outline-none 
        focus:ring-2 
        focus:ring-primary/50
        active:scale-95
        ${className}
      `}
      title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      {darkMode ? (
        <Sun className="h-5 w-5 text-amber-400 animate-spin-slow" />
      ) : (
        <Moon className="h-5 w-5 text-slate-600" />
      )}
    </button>
  );
};

export default DarkModeToggle;

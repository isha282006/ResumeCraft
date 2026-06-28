import React from 'react';

const GlassCard = ({ children, className = '', onClick, hover = false }) => {
  return (
    <div
      onClick={onClick}
      className={`
        rounded-2xl 
        p-6 
        transition-all 
        duration-300 
        glass-card-light 
        dark:glass-card-dark
        shadow-premium
        dark:shadow-premium-dark
        ${hover ? 'hover:scale-[1.02] hover:-translate-y-0.5 hover:shadow-xl dark:hover:shadow-2xl cursor-pointer' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

export default GlassCard;

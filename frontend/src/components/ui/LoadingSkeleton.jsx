import React from 'react';

const LoadingSkeleton = ({ count = 1, height = 'h-6', className = '' }) => {
  return (
    <div className="flex flex-col gap-3 w-full">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`
            animate-pulse 
            bg-slate-200 
            dark:bg-darkBg-border 
            rounded-xl 
            w-full 
            ${height} 
            ${className}
          `}
        />
      ))}
    </div>
  );
};

export default LoadingSkeleton;

import React from 'react';

const Input = ({
  label,
  id,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  required = false,
  error,
  icon: Icon,
  disabled = false,
  className = '',
  wrapperClass = ''
}) => {
  return (
    <div className={`flex flex-col gap-1.5 w-full ${wrapperClass}`}>
      {label && (
        <label htmlFor={id} className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {Icon && (
          <div className="absolute left-4 text-slate-400 pointer-events-none">
            <Icon className="h-4 w-4" />
          </div>
        )}
        <input
          id={id}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={`
            w-full 
            text-sm 
            rounded-xl 
            py-3
            ${Icon ? 'pl-11' : 'pl-4'} 
            pr-4
            bg-lightBg-input 
            dark:bg-darkBg-input
            border 
            ${error ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : 'border-slate-200 dark:border-darkBg-border focus:ring-primary/20 focus:border-primary'} 
            text-slate-800 
            dark:text-slate-100 
            placeholder-slate-400 
            dark:placeholder-slate-500
            transition-all 
            duration-200 
            focus:outline-none 
            focus:ring-4
            disabled:opacity-50
            disabled:cursor-not-allowed
            ${className}
          `}
        />
      </div>
      {error && <span className="text-xs text-red-500 mt-0.5">{error}</span>}
    </div>
  );
};

export default Input;

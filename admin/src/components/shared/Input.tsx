/**
 * Reusable Input Component
 * Hamere Market Themed
 */

import { ReactNode } from 'react';

interface InputProps {
  label?: string;
  type?: string;
  placeholder?: string;
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  multiline?: boolean;
  rows?: number;
  icon?: ReactNode;
  className?: string;
  name?: string;
}

const Input = ({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  required = false,
  disabled = false,
  multiline = false,
  rows = 3,
  icon,
  className = '',
  name,
  ...props
}: InputProps) => {
  const baseClasses = 'w-full px-4 py-2.5 rounded-xl border transition-all focus:outline-none focus:ring-2 focus:ring-gold/50';
  const errorClasses = error
    ? 'border-red-300 focus:border-red-500'
    : 'border-gray-300 focus:border-gold';

  return (
    <div className={`space-y-1 ${className}`}>
      {label && (
        <label className="block text-sm font-semibold" style={{ color: '#5E3A1C' }}>
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            {icon}
          </div>
        )}
        {multiline ? (
          <textarea
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            rows={rows}
            name={name}
            className={`${baseClasses} ${errorClasses} ${icon ? 'pl-10' : ''} resize-none`}
            {...props}
          />
        ) : (
          <input
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            name={name}
            className={`${baseClasses} ${errorClasses} ${icon ? 'pl-10' : ''}`}
            {...props}
          />
        )}
      </div>
      {error && (
        <p className="text-sm text-red-500 mt-1">{error}</p>
      )}
    </div>
  );
};

export default Input;


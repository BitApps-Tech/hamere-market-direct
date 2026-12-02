/**
 * Reusable Button Component
 * Hamere Market Themed
 */

import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: LucideIcon;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
}

const Button = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  icon: Icon,
  disabled = false,
  fullWidth = false,
  className = '',
}: ButtonProps) => {
  const baseClasses = 'inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed';

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  const variantStyles = {
    primary: {
      backgroundColor: '#C89F6A',
      color: '#FFFFFF',
      hoverBg: '#A67C52',
    },
    secondary: {
      backgroundColor: '#5E3A1C',
      color: '#FFFFFF',
      hoverBg: '#3D2412',
    },
    outline: {
      backgroundColor: 'transparent',
      color: '#C89F6A',
      border: '2px solid #C89F6A',
      hoverBg: '#FFF8E7',
    },
    danger: {
      backgroundColor: '#F44336',
      color: '#FFFFFF',
      hoverBg: '#D32F2F',
    },
  };

  const style = variantStyles[variant];

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      style={{
        backgroundColor: style.backgroundColor,
        color: style.color,
        ...('border' in style && style.border ? { border: style.border } : {}),
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.backgroundColor = style.hoverBg;
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled) {
          e.currentTarget.style.backgroundColor = style.backgroundColor;
        }
      }}
    >
      {Icon && <Icon size={size === 'sm' ? 16 : size === 'lg' ? 22 : 18} />}
      {children}
    </button>
  );
};

export default Button;


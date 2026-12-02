import * as React from "react"

interface LoadingSpinnerProps {
  text?: string
  size?: 'sm' | 'md' | 'lg'
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  text = "Loading...", 
  size = 'md' 
}) => {
  const sizeClasses = {
    sm: 'h-48',
    md: 'h-96',
    lg: 'h-screen'
  }

  const logoSizes = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-24 h-24'
  }

  return (
    <div className={`flex flex-col items-center justify-center ${sizeClasses[size]} gap-4`}>
      <div className="relative">
        {/* Rotating Logo */}
        <div className="relative">
          <img
            src="/logo.png"
            alt="Loading"
            className={`${logoSizes[size]} object-contain animate-spin`}
            style={{ animationDuration: '2s' }}
            onError={(e) => {
              const img = e.currentTarget as HTMLImageElement;
              img.style.display = 'none';
              const fallback = img.nextElementSibling;
              if (fallback) fallback.classList.remove('hidden');
            }}
          />
          {/* Fallback icon if logo doesn't load */}
          <div className={`${logoSizes[size]} hidden flex items-center justify-center`}>
            <div className={`${logoSizes[size]} border-4 border-gold/30 border-t-gold rounded-full animate-spin`}></div>
          </div>
        </div>
      </div>
      <p className="text-gray-400 animate-pulse">{text}</p>
    </div>
  )
}


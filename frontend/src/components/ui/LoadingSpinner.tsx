import React from 'react';

export interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  text?: string
  className?: string
}

const sizeMap = {
  sm: 20,
  md: 32,
  lg: 48,
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  text,
  className = '',
}) => {
  const px = sizeMap[size] || sizeMap.md
  const strokeWidth = size === 'sm' ? 3 : 2.5

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 py-8 ${className}`}
      role="status"
    >
      <svg
        width={px}
        height={px}
        viewBox="0 0 50 50"
        className="animate-orbit"
        aria-hidden="true"
      >
        {/* Outer ring */}
        <circle
          cx="25" cy="25" r="20"
          fill="none"
          stroke="var(--sa-accent-line)"
          strokeWidth={strokeWidth}
          opacity="0.3"
        />
        {/* Active arc */}
        <circle
          cx="25" cy="25" r="20"
          fill="none"
          stroke="var(--sa-accent)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray="90 210"
          strokeDashoffset="-15"
        />
        {/* Center dot */}
        <circle cx="25" cy="25" r="3" fill="var(--sa-accent)" opacity="0.6" />
      </svg>
      {text && (
        <span
          className="font-body text-xs font-medium uppercase tracking-wider"
          style={{ color: 'var(--sa-text-2)' }}
        >
          {text}
        </span>
      )}
    </div>
  )
}

export default LoadingSpinner

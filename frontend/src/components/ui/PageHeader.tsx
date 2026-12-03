import React from 'react';
import type { LucideIcon } from 'lucide-react';

export interface PageHeaderProps {
  icon?: LucideIcon;
  title: string;
  subtitle?: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  icon: Icon,
  title,
  subtitle,
  description,
  children,
  className = '',
}) => {
  return (
    <header className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 ${className}`}>
      <div className="flex items-center gap-4">
        {Icon && (
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'var(--sa-accent-soft)' }}
          >
            <Icon className="w-6 h-6" style={{ color: 'var(--sa-accent)' }} aria-hidden="true" />
          </div>
        )}
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight" style={{ color: 'var(--sa-text)' }}>
            {title}
          </h1>
          {(subtitle || description) && (
            <p className="mt-1 text-sm font-body" style={{ color: 'var(--sa-text-2)' }}>
              {subtitle || description}
            </p>
          )}
        </div>
      </div>
      {children && (
        <div className="flex items-center gap-3 flex-shrink-0">
          {children}
        </div>
      )}
    </header>
  );
};

export default PageHeader;

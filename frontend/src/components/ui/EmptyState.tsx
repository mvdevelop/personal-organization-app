import React from 'react';
import { Inbox } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: IconProp = Inbox,
  title,
  description,
  action,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-12 px-6 ${className}`}
      role="status"
      aria-label="Estado vazio"
    >
      {/* Illustration */}
      <div className="mb-5 relative">
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center"
          style={{
            background: 'var(--sa-accent-soft)',
            boxShadow: '0 0 0 4px var(--sa-accent-soft)',
          }}
        >
          <IconProp
            className="w-9 h-9"
            style={{ color: 'var(--sa-accent)' }}
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Title */}
      <p
        className="font-display text-lg font-semibold leading-tight mb-2"
        style={{ color: 'var(--sa-text)' }}
      >
        {title}
      </p>

      {/* Description */}
      {description && (
        <p
          className="font-body text-sm leading-relaxed max-w-xs mx-auto"
          style={{ color: 'var(--sa-text-2)' }}
        >
          {description}
        </p>
      )}

      {/* Action */}
      {action && (
        <div className="mt-6">{action}</div>
      )}
    </div>
  );
};

export default EmptyState;

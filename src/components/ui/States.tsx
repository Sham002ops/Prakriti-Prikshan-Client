import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from './Button';

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="rounded-[20px] border border-dashed border-[#E5E9E7] bg-[#F5F6F8]/60 px-6 py-9 text-center">
    {icon && (
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-white border border-[#E5E9E7] text-[#28654D] shadow-xs">
        {icon}
      </div>
    )}
    <h3 className="text-sm font-semibold text-[#202927]">{title}</h3>
    <p className="mt-1 max-w-md mx-auto text-xs sm:text-sm text-[#737E7A]">{description}</p>
    {action && <div className="mt-4 flex justify-center">{action}</div>}
  </div>
);

export const ErrorState: React.FC<{
  title?: string;
  message: string;
  onRetry?: () => void;
}> = ({ title = 'Unable to load data', message, onRetry }) => (
  <div
    role="alert"
    className="rounded-[20px] border border-[#F7CACA] bg-[#FDECEC] p-5 text-[#B53434]"
  >
    <div className="flex items-start gap-3">
      <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="flex-1">
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="mt-1 text-sm">{message}</p>
        {onRetry && (
          <div className="mt-3">
            <Button variant="outline" size="sm" onClick={onRetry}>
              Retry
            </Button>
          </div>
        )}
      </div>
    </div>
  </div>
);

export const LoadingSkeleton: React.FC<{ rows?: number; className?: string }> = ({
  rows = 3,
  className = '',
}) => (
  <div className={`space-y-3 animate-pulse ${className}`} aria-hidden="true">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-12 rounded-2xl bg-[#E5E9E7]/70" />
    ))}
  </div>
);

export const PageLoader: React.FC<{ message?: string }> = ({ message = 'Loading...' }) => (
  <div className="min-h-[38vh] flex items-center justify-center p-6">
    <div className="text-center space-y-2.5">
      <div className="h-7 w-7 mx-auto rounded-full border-2 border-[#203032] border-t-transparent animate-spin" />
      <p className="text-sm text-[#737E7A]">{message}</p>
    </div>
  </div>
);

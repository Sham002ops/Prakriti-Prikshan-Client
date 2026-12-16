import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from './Button';

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="rounded-xl border border-dashed border-[#DCE5DE] bg-white px-6 py-10 text-center">
    {icon && (
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#E6EFE8] text-[#28654D]">
        {icon}
      </div>
    )}
    <h3 className="text-sm font-semibold text-[#20332B]">{title}</h3>
    <p className="mt-1 max-w-md mx-auto text-sm text-[#64756B]">{description}</p>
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
    className="rounded-xl border border-[#F5BDBD] bg-[#FDECEC] p-5 text-[#991B1B]"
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

export const PageLoader: React.FC<{ message?: string }> = ({ message = 'Loading...' }) => (
  <div className="min-h-[40vh] flex items-center justify-center p-6">
    <div className="text-center space-y-2">
      <div className="h-7 w-7 mx-auto rounded-full border-2 border-[#28654D] border-t-transparent animate-spin" />
      <p className="text-sm text-[#64756B]">{message}</p>
    </div>
  </div>
);

import React from 'react';

export const Card: React.FC<{
  children: React.ReactNode;
  variant?: 'glass' | 'strong';
  className?: string;
}> = ({ children, variant = 'glass', className = '' }) => (
  <div
    className={`${
      variant === 'strong' ? 'glass-surface-strong' : 'glass-surface'
    } ${className}`}
  >
    {children}
  </div>
);

export const DashboardCard = Card;

export const CardHeader: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div className={`px-6 py-4 border-b border-[#202E35]/8 ${className}`}>{children}</div>
);

export const CardTitle: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <h3 className={`text-[15px] font-semibold tracking-tight text-[#202E35] ${className}`}>
    {children}
  </h3>
);

export const CardDescription: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <p className={`mt-1 text-xs text-[#627580] ${className}`}>{children}</p>
);

export const CardContent: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => <div className={`p-6 ${className}`}>{children}</div>;

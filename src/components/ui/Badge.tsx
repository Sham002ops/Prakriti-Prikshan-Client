import React from 'react';

export type BadgeVariant = 'neutral' | 'success' | 'warning' | 'error' | 'info' | 'sage';

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-[#F1F5F2] text-[#4A5C52] border-[#DCE5DE]',
  sage: 'bg-[#E6EFE8] text-[#28654D] border-[#C9DDD0]',
  success: 'bg-[#EAF5EF] text-[#1E6B47] border-[#BBE0CB]',
  warning: 'bg-[#FEF5E7] text-[#9A5B13] border-[#F6D7A7]',
  error: 'bg-[#FDECEC] text-[#991B1B] border-[#F5BDBD]',
  info: 'bg-[#EBF3F7] text-[#2C5D78] border-[#C4DCE8]',
};

export const Badge: React.FC<{
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}> = ({ variant = 'neutral', children, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${BADGE_CLASSES[variant]} ${className}`}
  >
    {children}
  </span>
);

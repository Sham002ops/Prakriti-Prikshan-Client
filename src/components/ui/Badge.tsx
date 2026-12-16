import React from 'react';

export type BadgeVariant =
  | 'neutral'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'lavender'
  | 'sage';

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-[#F0F3F2] text-[#627580] border-[#202E35]/10',
  sage: 'bg-[#E9F3EE] text-[#28654D] border-[#CFE3D9]',
  success: 'bg-[#E8FAF3] text-[#157350] border-[#BCECD9]',
  warning: 'bg-[#FDF6E2] text-[#8F650D] border-[#F4DF9F]',
  error: 'bg-[#FDECEC] text-[#B53434] border-[#F7CACA]',
  info: 'bg-[#E8F8FB] text-[#177483] border-[#BBE9F0]',
  lavender: 'bg-[#F3F0FF] text-[#6143BA] border-[#DDD4FE]',
};

const DOT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-[#98A29E]',
  sage: 'bg-[#28654D]',
  success: 'bg-[#24C78E]',
  warning: 'bg-[#EABF52]',
  error: 'bg-[#EF6464]',
  info: 'bg-[#35C4D8]',
  lavender: 'bg-[#A78BFA]',
};

export const Badge: React.FC<{
  variant?: BadgeVariant;
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}> = ({ variant = 'neutral', dot = false, children, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-tight ${BADGE_CLASSES[variant]} ${className}`}
  >
    {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[variant]}`} aria-hidden="true" />}
    {children}
  </span>
);

export const StatusBadge = Badge;

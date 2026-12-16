import React from 'react';
import { Link } from 'react-router-dom';

export const BentoGrid: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div className={`grid grid-cols-1 lg:grid-cols-12 gap-5 ${className}`}>{children}</div>
);

export const PageHeader: React.FC<{
  title: string;
  subtitle?: string;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
}> = ({ title, subtitle, meta, actions }) => (
  <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div className="space-y-1">
      {meta && <div className="text-xs font-medium text-[#737E7A]">{meta}</div>}
      <h2 className="text-2xl sm:text-[30px] font-semibold tracking-tight text-[#202927] leading-tight">
        {title}
      </h2>
      {subtitle && <p className="text-sm text-[#737E7A] max-w-2xl">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
  </div>
);

export type StatAccent = 'emerald' | 'cyan' | 'lavender' | 'amber' | 'coral';

const ICON_ACCENTS: Record<StatAccent, string> = {
  emerald: 'bg-[#24C78E]/15 text-[#24C78E]',
  cyan: 'bg-[#35C4D8]/15 text-[#35C4D8]',
  lavender: 'bg-[#A78BFA]/15 text-[#A78BFA]',
  amber: 'bg-[#EABF52]/15 text-[#EABF52]',
  coral: 'bg-[#EF6464]/15 text-[#EF6464]',
};

export const StatCard: React.FC<{
  label: string;
  value: number | string;
  supporting?: string;
  icon: React.ReactNode;
  accent?: StatAccent;
  to?: string;
}> = ({ label, value, supporting, icon, accent = 'emerald', to }) => {
  const inner = (
    <div className="bg-[#203032] hover:bg-[#2C4140] text-white rounded-[22px] p-5 shadow-[0_10px_26px_rgba(32,48,50,0.12)] transition-all duration-200 h-full flex items-center gap-4">
      <div
        className={`h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 ${ICON_ACCENTS[accent]}`}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-[#B8C4C2] truncate">{label}</p>
        <p className="mt-1 text-[30px] leading-none font-semibold tracking-tight tabular-nums text-white">
          {value}
        </p>
        {supporting && <p className="mt-1.5 text-[11px] text-[#98A29E] truncate">{supporting}</p>}
      </div>
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block h-full rounded-[22px] focus-visible:outline-2">
        {inner}
      </Link>
    );
  }
  return inner;
};

export const QuickAction: React.FC<{
  label: string;
  description?: string;
  icon: React.ReactNode;
  to: string;
  accent?: StatAccent;
}> = ({ label, description, icon, to, accent = 'emerald' }) => {
  const badgeClasses: Record<StatAccent, string> = {
    emerald: 'bg-[#E8FAF3] text-[#157350]',
    cyan: 'bg-[#E8F8FB] text-[#177483]',
    lavender: 'bg-[#F3F0FF] text-[#6143BA]',
    amber: 'bg-[#FDF6E2] text-[#8F650D]',
    coral: 'bg-[#FDECEC] text-[#B53434]',
  };
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-2xl border border-[#E5E9E7] bg-white px-4 py-3 shadow-[0_2px_10px_rgba(32,48,50,0.03)] hover:border-[#203032]/30 hover:bg-[#F5F6F8]/60 transition-all"
    >
      <div className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${badgeClasses[accent]}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <span className="block text-sm font-medium text-[#202927] group-hover:text-[#28654D] truncate">
          {label}
        </span>
        {description && <span className="block text-[11px] text-[#737E7A] truncate">{description}</span>}
      </div>
    </Link>
  );
};

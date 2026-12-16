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
  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div className="space-y-1 min-w-0">
      {meta && <div className="text-xs font-medium text-[#627580]">{meta}</div>}
      <h2 className="text-2xl sm:text-[30px] font-semibold tracking-tight text-[#202E35] leading-tight">
        {title}
      </h2>
      {subtitle && <p className="text-sm text-[#627580] max-w-2xl">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
  </div>
);

export type StatAccent = 'emerald' | 'cyan' | 'lavender' | 'amber' | 'coral';

const ICON_ACCENTS: Record<StatAccent, string> = {
  emerald: 'bg-[#65C69A]/18 text-[#9ADBB9] border border-[#65C69A]/25',
  cyan: 'bg-[#35C4D8]/18 text-[#7BE1EF] border border-[#35C4D8]/25',
  lavender: 'bg-[#A78BFA]/18 text-[#C8B7FC] border border-[#A78BFA]/25',
  amber: 'bg-[#EABF52]/18 text-[#F5D985] border border-[#EABF52]/25',
  coral: 'bg-[#EF6464]/18 text-[#F79A9A] border border-[#EF6464]/25',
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
    <div className="dark-charcoal-gradient dark-charcoal-gradient-hover text-white rounded-[22px] p-5 border border-white/10 transition-all duration-200 h-full flex items-center gap-4">
      <div
        className={`h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 ${ICON_ACCENTS[accent]}`}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-[#C5D3D5] truncate">{label}</p>
        <p className="mt-1 text-[30px] leading-none font-semibold tracking-tight tabular-nums text-white">
          {value}
        </p>
        {supporting && <p className="mt-1.5 text-[11px] text-[#9EB0B4] truncate">{supporting}</p>}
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
      className="group glass-surface flex items-center gap-3 px-4 py-3 hover:bg-white/85 transition-all"
    >
      <div className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${badgeClasses[accent]}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <span className="block text-sm font-medium text-[#202E35] group-hover:text-[#28654D] truncate">
          {label}
        </span>
        {description && <span className="block text-[11px] text-[#627580] truncate">{description}</span>}
      </div>
    </Link>
  );
};

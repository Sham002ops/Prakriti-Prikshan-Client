import React from 'react';

const AVATAR_TONES = [
  'bg-[#E8FAF3] text-[#157350] border-[#BCECD9]',
  'bg-[#E8F8FB] text-[#177483] border-[#BBE9F0]',
  'bg-[#F3F0FF] text-[#6143BA] border-[#DDD4FE]',
  'bg-[#FDF6E2] text-[#8F650D] border-[#F4DF9F]',
  'bg-[#F0F3F2] text-[#203032] border-[#202E35]/10',
];

function getInitials(name: string): string {
  const parts = name
    .replace(/\(.*?\)/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'P';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getTone(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

export const PatientAvatar: React.FC<{
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ name, size = 'md', className = '' }) => {
  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 text-[11px]'
      : size === 'lg'
      ? 'h-12 w-12 text-sm'
      : 'h-9 w-9 text-xs';
  return (
    <div
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-semibold ${sizeClass} ${getTone(
        name
      )} ${className}`}
    >
      {getInitials(name)}
    </div>
  );
};

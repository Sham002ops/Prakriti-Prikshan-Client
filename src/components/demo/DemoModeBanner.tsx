import React from 'react';
import { LogOut } from 'lucide-react';

export const DemoModeBanner: React.FC<{
  onExitDemo: () => void;
}> = ({ onExitDemo }) => (
  <div
    role="status"
    title="Demo Mode — Exploring fictional data"
    aria-label="Demo Mode — Exploring fictional data"
    className="inline-flex items-center gap-2 rounded-full border border-white/75 bg-white/80 pl-3 pr-1.5 py-1 text-xs text-[#202E35] shadow-[0_2px_10px_rgba(32,46,53,0.06)]"
  >
    <span className="inline-block h-2 w-2 rounded-full bg-[#24C78E] shrink-0" aria-hidden="true" />
    <span className="font-semibold tracking-tight">Demo Mode</span>
    <span className="hidden xl:inline text-[11px] text-[#627580]">· Fictional data</span>
    <span className="sr-only">Exploring fictional data</span>
    <button
      type="button"
      onClick={onExitDemo}
      className="inline-flex items-center gap-1 rounded-full dark-charcoal-gradient dark-charcoal-gradient-hover px-2.5 py-1 text-[11px] font-medium text-white transition-all cursor-pointer"
    >
      <LogOut className="h-3 w-3" aria-hidden="true" />
      Exit Demo
    </button>
  </div>
);

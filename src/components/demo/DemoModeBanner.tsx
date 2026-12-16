import React from 'react';
import { LogOut } from 'lucide-react';

export const DemoModeBanner: React.FC<{
  onExitDemo: () => void;
}> = ({ onExitDemo }) => (
  <div
    role="status"
    className="bg-[#203032] text-white px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
  >
    <div className="flex items-center gap-2">
      <span className="inline-block h-2 w-2 rounded-full bg-[#24C78E]" aria-hidden="true" />
      <span className="font-medium tracking-tight">Demo Mode — Exploring fictional data</span>
    </div>
    <button
      type="button"
      onClick={onExitDemo}
      className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 px-3 py-1 text-[11px] font-medium text-white transition-colors cursor-pointer"
    >
      <LogOut className="h-3 w-3" aria-hidden="true" />
      Exit Demo
    </button>
  </div>
);

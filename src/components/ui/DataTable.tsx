import React from 'react';

export const DataTable: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div
    className={`bg-white border border-[#E5E9E7] rounded-[22px] shadow-[0_2px_12px_rgba(32,48,50,0.04)] overflow-hidden ${className}`}
  >
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">{children}</table>
    </div>
  </div>
);

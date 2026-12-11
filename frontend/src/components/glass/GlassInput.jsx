import React, { forwardRef } from 'react';
import { cn } from '../../utils/cn.js';

export const GlassInput = forwardRef(function GlassInput(
  { label, error, icon: Icon, className, type = 'text', ...props },
  ref
) {
  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium text-slate-300">{label}</label>}
      <div className="relative flex items-center">
        {Icon && (
          <div className="absolute left-3.5 text-slate-400 pointer-events-none">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <input
          ref={ref}
          type={type}
          className={cn(
            'w-full bg-slate-900/60 border border-white/10 rounded-lg px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 backdrop-blur-md outline-none transition-all duration-200',
            'focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 focus:bg-slate-900/80',
            Icon && 'pl-10',
            error && 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/20',
            className
          )}
          {...props}
        />
      </div>
      {error && <span className="text-xs text-rose-400">{error}</span>}
    </div>
  );
});


import React from 'react';
import { cn } from '../../utils/cn.js';

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-dashed border-white/10 bg-slate-900/30 backdrop-blur-sm',
        className
      )}
    >
      {Icon && (
        <div className="p-4 rounded-2xl bg-slate-800/60 border border-white/10 text-slate-400 mb-4">
          <Icon className="w-8 h-8" />
        </div>
      )}
      <h3 className="text-base font-semibold text-white mb-1">{title}</h3>
      <p className="text-sm text-slate-400 max-w-sm mb-6">{description}</p>
      {action}
    </div>
  );
}

export function SkeletonLoader({ count = 3, className }) {
  return (
    <div className="flex flex-col gap-3 w-full">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={cn(
            'h-14 w-full rounded-xl bg-slate-800/40 border border-white/5 animate-pulse',
            className
          )}
        />
      ))}
    </div>
  );
}


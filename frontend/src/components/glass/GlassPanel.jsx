import React from 'react';
import { cn } from '../../utils/cn.js';

export function GlassPanel({ children, className, ...props }) {
  return (
    <div
      className={cn(
        'glass-panel rounded-2xl border border-white/10 p-6 shadow-glass',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}


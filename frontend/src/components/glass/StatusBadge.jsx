import React from 'react';
import { cn } from '../../utils/cn.js';

export function StatusBadge({ status, className }) {
  const statusStyles = {
    COMPLETED: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    FAILED: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    PENDING: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    PROCESSING: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 animate-pulse',
    STATIC_ANALYSIS: 'bg-blue-500/10 text-blue-400 border-blue-500/20 animate-pulse',
    AI_ANALYSIS: 'bg-violet-500/10 text-violet-400 border-violet-500/20 animate-pulse',
    Open: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    Reviewed: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    Accepted: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    Dismissed: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    Resolved: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  };

  const style = statusStyles[status] || 'bg-slate-500/10 text-slate-400 border-slate-500/20';

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border backdrop-blur-sm',
        style,
        className
      )}
    >
      {status}
    </span>
  );
}

export function SeverityBadge({ severity, className }) {
  const severityStyles = {
    critical: 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-sm shadow-rose-500/10',
    high: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
    medium: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    low: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    info: 'bg-slate-500/20 text-slate-300 border-slate-500/40',
  };

  const sevLower = (severity || 'info').toLowerCase();
  const style = severityStyles[sevLower] || severityStyles.info;

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-md text-[11px] uppercase tracking-wider font-bold border',
        style,
        className
      )}
    >
      {severity}
    </span>
  );
}


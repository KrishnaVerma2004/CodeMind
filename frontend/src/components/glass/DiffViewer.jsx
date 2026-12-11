import React from 'react';
import { cn } from '../../utils/cn.js';

export function DiffViewer({ original, modified, className }) {
  const origLines = (original || '').split('\n');
  const modLines = (modified || '').split('\n');

  return (
    <div
      className={cn(
        'rounded-xl border border-white/10 overflow-hidden font-["JetBrains_Mono",monospace] text-xs',
        className
      )}
    >
      <div className="grid grid-cols-2 bg-slate-900/80 border-b border-white/10 px-4 py-2 text-slate-400 font-semibold text-[11px] uppercase tracking-wider">
        <span className="text-rose-400">Current Code (Original)</span>
        <span className="text-emerald-400">Suggested Fix / Refactored</span>
      </div>

      <div className="grid grid-cols-2 divide-x divide-white/10 bg-slate-950/80 overflow-x-auto max-h-80">
        {/* Original */}
        <div className="p-3 text-slate-300 space-y-0.5">
          {origLines.map((line, idx) => (
            <div key={idx} className="flex gap-3 hover:bg-rose-500/10 px-1 rounded">
              <span className="text-slate-600 select-none w-6 text-right">{idx + 1}</span>
              <pre className="font-mono text-rose-300/90 whitespace-pre">{line}</pre>
            </div>
          ))}
        </div>

        {/* Modified */}
        <div className="p-3 text-slate-300 space-y-0.5">
          {modLines.map((line, idx) => (
            <div key={idx} className="flex gap-3 hover:bg-emerald-500/10 px-1 rounded">
              <span className="text-slate-600 select-none w-6 text-right">{idx + 1}</span>
              <pre className="font-mono text-emerald-300/90 whitespace-pre">{line}</pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


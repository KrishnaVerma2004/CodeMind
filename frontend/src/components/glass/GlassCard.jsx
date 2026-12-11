import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn.js';

export function GlassCard({
  children,
  className,
  glow = 'none', // 'none' | 'cyan' | 'violet'
  onClick,
  ...props
}) {
  const glowClasses = {
    none: '',
    cyan: 'hover:shadow-[0_0_25px_rgba(6,182,212,0.18)] hover:border-cyan-500/30',
    violet: 'hover:shadow-[0_0_25px_rgba(139,92,246,0.18)] hover:border-violet-500/30',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      whileHover={onClick ? { scale: 1.01 } : undefined}
      whileTap={onClick ? { scale: 0.99 } : undefined}
      onClick={onClick}
      className={cn(
        'glass-card rounded-xl p-5 text-slate-100',
        glowClasses[glow],
        onClick && 'cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}


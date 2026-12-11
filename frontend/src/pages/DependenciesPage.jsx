import React, { useState, useEffect } from 'react';
import {
  Package,
  AlertTriangle,
  CheckCircle2,
  Layers,
  Search,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import api from '../services/api.js';
import { useRepository } from '../context/RepositoryContext.jsx';
import { GlassCard } from '../components/glass/GlassCard.jsx';
import { GlassButton } from '../components/glass/GlassButton.jsx';
import { EmptyState } from '../components/glass/EmptyState.jsx';
import { SkeletonLoader } from '../components/glass/EmptyState.jsx';

export function DependenciesPage() {
  const { activeRepo } = useRepository();
  const [dependencies, setDependencies] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all' | 'unused' | 'vulnerable'
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDeps() {
      if (!activeRepo) return;
      try {
        setLoading(true);
        let url = `/dependencies/${activeRepo._id}?`;
        if (filter !== 'all') url += `filter=${filter}&`;

        const res = await api.get(url);
        setDependencies(res.data.dependencies || []);
        setSummary(res.data.summary);
      } catch (err) {
        console.error('Failed to load dependencies:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDeps();
  }, [activeRepo, filter]);

  if (!activeRepo) {
    return (
      <EmptyState
        icon={Package}
        title="No Repository Selected"
        description="Select a repository to inspect npm dependencies and unused package detection."
      />
    );
  }

  const filteredDeps = dependencies.filter((d) =>
    !search || d.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Package className="w-6 h-6 text-cyan-400" />
            Dependency Intelligence
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            AST-powered unused dependency detection, package health audits, and direct vs dev dependency analysis.
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <span className="text-xs font-semibold text-slate-400 uppercase">Total Packages</span>
          <div className="text-3xl font-extrabold text-white mt-2">{summary?.total || 0}</div>
          <p className="text-[11px] text-slate-400 mt-1">{summary?.prodCount || 0} prod • {summary?.devCount || 0} dev</p>
        </GlassCard>

        <GlassCard className="p-4 border-amber-500/30 bg-amber-500/5">
          <span className="text-xs font-semibold text-amber-400 uppercase">Potentially Unused</span>
          <div className="text-3xl font-extrabold text-white mt-2">{summary?.unusedCount || 0}</div>
          <p className="text-[11px] text-slate-400 mt-1">Zero AST import references</p>
        </GlassCard>

        <GlassCard className="p-4 border-rose-500/30 bg-rose-500/5">
          <span className="text-xs font-semibold text-rose-400 uppercase">Vulnerable Packages</span>
          <div className="text-3xl font-extrabold text-white mt-2">{summary?.vulnerableCount || 0}</div>
          <p className="text-[11px] text-slate-400 mt-1">Flagged in package audit</p>
        </GlassCard>

        <GlassCard className="p-4 border-emerald-500/30 bg-emerald-500/5">
          <span className="text-xs font-semibold text-emerald-400 uppercase">Active Packages</span>
          <div className="text-3xl font-extrabold text-white mt-2">
            {Math.max(0, (summary?.total || 0) - (summary?.unusedCount || 0))}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Actively imported in codebase</p>
        </GlassCard>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:w-80 relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search package name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900/60 border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-500/40"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {[
            { id: 'all', label: 'All Packages' },
            { id: 'unused', label: 'Unused Only' },
            { id: 'vulnerable', label: 'Vulnerabilities' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${
                filter === tab.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'bg-slate-900/40 text-slate-400 hover:text-white border border-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Dependency Cards Grid */}
      {loading ? (
        <SkeletonLoader count={4} />
      ) : filteredDeps.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No Dependencies Match Filter"
          description="Try switching filters or searching another package name."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDeps.map((dep) => (
            <GlassCard key={dep._id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-white truncate max-w-[200px]">{dep.name}</h4>
                  <span className="text-[11px] font-mono text-cyan-400">{dep.currentVersion}</span>
                </div>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-400">
                  {dep.type === 'dependencies' ? 'Production' : 'Dev'}
                </span>
              </div>

              {/* Status Tags */}
              <div className="flex flex-wrap items-center gap-1.5">
                {dep.isUnused ? (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    Potentially Unused
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Active ({dep.importedInFiles?.length || 1} files)
                  </span>
                )}

                {dep.isVulnerable && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" />
                    Vulnerable
                  </span>
                )}
              </div>

              {/* Imported Files Preview */}
              {dep.importedInFiles?.length > 0 && (
                <div className="text-[11px] text-slate-400 border-t border-white/10 pt-2 truncate">
                  Imported in: <span className="font-mono text-slate-300">{dep.importedInFiles[0]}</span>
                  {dep.importedInFiles.length > 1 && ` +${dep.importedInFiles.length - 1} more`}
                </div>
              )}
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}


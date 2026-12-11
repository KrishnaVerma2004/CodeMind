import React, { useState, useEffect } from 'react';
import {
  FileSearch,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  ShieldAlert,
  Search,
  ExternalLink,
  Sparkles,
  Layers,
} from 'lucide-react';
import api from '../services/api.js';
import { useRepository } from '../context/RepositoryContext.jsx';
import { GlassCard } from '../components/glass/GlassCard.jsx';
import { GlassButton } from '../components/glass/GlassButton.jsx';
import { SeverityBadge, StatusBadge } from '../components/glass/StatusBadge.jsx';
import { DiffViewer } from '../components/glass/DiffViewer.jsx';
import { EmptyState } from '../components/glass/EmptyState.jsx';
import { SkeletonLoader } from '../components/glass/EmptyState.jsx';

const CATEGORIES = [
  { id: 'all', label: 'All Findings' },
  { id: 'logical_bug', label: 'Logical Bugs' },
  { id: 'runtime_error', label: 'Runtime Errors' },
  { id: 'code_smell', label: 'Code Smells' },
  { id: 'duplicate_code', label: 'Duplicate Code' },
  { id: 'excessive_complexity', label: 'Complexity' },
  { id: 'maintainability', label: 'Maintainability' },
  { id: 'error_handling', label: 'Error Handling' },
  { id: 'performance_bottleneck', label: 'Performance' },
  { id: 'best_practice', label: 'Best Practices' },
  { id: 'unused_variable', label: 'Unused Variables' },
  { id: 'naming_convention', label: 'Naming' },
];

export function CodeReviewPage() {
  const { activeRepo, activeAnalysis } = useRepository();
  const [findings, setFindings] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [search, setSearch] = useState('');
  const [activeFinding, setActiveFinding] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFindings() {
      if (!activeAnalysis?._id) return;
      try {
        setLoading(true);
        let url = `/analysis/${activeAnalysis._id}/findings?`;
        if (selectedCategory !== 'all') url += `category=${selectedCategory}&`;
        if (selectedSeverity !== 'all') url += `severity=${selectedSeverity}&`;
        if (search) url += `search=${encodeURIComponent(search)}&`;

        const res = await api.get(url);
        setFindings(res.data.findings || []);
        if (res.data.findings?.length > 0 && !activeFinding) {
          setActiveFinding(res.data.findings[0]);
        }
      } catch (err) {
        console.error('Failed to load findings:', err);
      } finally {
        setLoading(false);
      }
    }
    loadFindings();
  }, [activeAnalysis?._id, selectedCategory, selectedSeverity, search]);

  const handleUpdateStatus = async (findingId, newStatus) => {
    try {
      const res = await api.patch(`/code-review/findings/${findingId}/status`, { status: newStatus });
      setFindings((prev) => prev.map((f) => (f._id === findingId ? res.data.finding : f)));
      if (activeFinding?._id === findingId) {
        setActiveFinding(res.data.finding);
      }
    } catch (err) {
      alert(`Failed to update status: ${err.message}`);
    }
  };

  if (!activeRepo) {
    return (
      <EmptyState
        icon={FileSearch}
        title="No Repository Selected"
        description="Select a repository to view code review findings and automated quality insights."
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-5 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">AI Code Review Engine</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            12-category automated code quality analysis with AST verification and suggested fixes.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
            {findings.length} Findings
          </span>
        </div>
      </div>

      {/* Filter Chips Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
              selectedCategory === cat.id
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'bg-slate-900/40 text-slate-400 hover:text-white border border-white/5'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Search & Severity Secondary Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:w-72 relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Filter by title or file..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900/60 border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-500/40"
          />
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {['all', 'critical', 'high', 'medium', 'low'].map((sev) => (
            <button
              key={sev}
              onClick={() => setSelectedSeverity(sev)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase transition-all ${
                selectedSeverity === sev
                  ? 'bg-white/15 text-white border border-white/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Findings List (Left) and Finding Details Drawer (Right) */}
      <div className="grid grid-cols-12 gap-5">
        {/* Left List */}
        <div className="col-span-12 lg:col-span-5 space-y-2.5">
          {loading ? (
            <SkeletonLoader count={5} />
          ) : findings.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No Findings in Category"
              description="No code review findings match your active filter criteria."
            />
          ) : (
            findings.map((f) => {
              const isActive = activeFinding?._id === f._id;
              return (
                <div
                  key={f._id}
                  onClick={() => setActiveFinding(f)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer backdrop-blur-md ${
                    isActive
                      ? 'bg-slate-800/80 border-cyan-500/40 shadow-lg shadow-cyan-500/10'
                      : 'bg-slate-900/50 border-white/10 hover:border-white/20 hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <h4 className="text-xs font-bold text-white truncate max-w-[260px]">{f.title}</h4>
                    <SeverityBadge severity={f.severity} />
                  </div>

                  <div className="text-[11px] text-slate-400 truncate mb-2">
                    {f.filePath}:{f.lineNumber}
                  </div>

                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 uppercase font-semibold">{f.detectionMethod}</span>
                    <StatusBadge status={f.status} />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Details Card */}
        <div className="col-span-12 lg:col-span-7">
          {activeFinding ? (
            <GlassCard className="p-6 space-y-5 sticky top-20">
              {/* Finding Title & Badges */}
              <div className="pb-4 border-b border-white/10 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base font-extrabold text-white leading-snug">{activeFinding.title}</h3>
                  <SeverityBadge severity={activeFinding.severity} />
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="font-mono text-cyan-300 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/30">
                    {activeFinding.filePath}:{activeFinding.lineNumber}
                  </span>
                  <span>•</span>
                  <span>Category: <strong className="text-slate-200">{activeFinding.category}</strong></span>
                  <span>•</span>
                  <span>Confidence: <strong className="text-slate-200">{activeFinding.confidenceLevel}</strong></span>
                  <span>•</span>
                  <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-bold text-slate-300">
                    {activeFinding.verificationStatus}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">Description</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{activeFinding.description}</p>
              </div>

              {/* Technical Explanation */}
              {activeFinding.technicalExplanation && (
                <div>
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Technical Architecture Explanation
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{activeFinding.technicalExplanation}</p>
                </div>
              )}

              {/* Recommendation */}
              {activeFinding.recommendation && (
                <div className="p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                  <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-1">
                    Recommended Fix
                  </h4>
                  <p className="text-xs text-slate-200 leading-relaxed">{activeFinding.recommendation}</p>
                </div>
              )}

              {/* Diff Viewer (Before / After fix) */}
              {activeFinding.codeSnippet?.original && (
                <div>
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Code Fix Preview
                  </h4>
                  <DiffViewer
                    original={activeFinding.codeSnippet.original}
                    modified={activeFinding.codeSnippet.suggestedFix || activeFinding.codeSnippet.original}
                  />
                </div>
              )}

              {/* Status Action Buttons */}
              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-xs text-slate-400">Current Status: <StatusBadge status={activeFinding.status} /></span>
                <div className="flex items-center gap-2">
                  {['Open', 'Reviewed', 'Accepted', 'Resolved', 'Dismissed'].map((st) => (
                    <button
                      key={st}
                      onClick={() => handleUpdateStatus(activeFinding._id, st)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors border ${
                        activeFinding.status === st
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
                          : 'bg-white/5 text-slate-400 hover:text-white border-white/10'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </GlassCard>
          ) : (
            <GlassCard className="p-12 text-center text-slate-500 text-xs">
              Select a finding from the list to view its complete audit details and suggested fix.
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}


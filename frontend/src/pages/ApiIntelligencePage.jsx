import React, { useState, useEffect } from 'react';
import {
  Webhook,
  Search,
  Download,
  Lock,
  FileCode,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import api from '../services/api.js';
import { useRepository } from '../context/RepositoryContext.jsx';
import { GlassCard } from '../components/glass/GlassCard.jsx';
import { GlassButton } from '../components/glass/GlassButton.jsx';
import { EmptyState } from '../components/glass/EmptyState.jsx';
import { SkeletonLoader } from '../components/glass/EmptyState.jsx';

const METHOD_COLORS = {
  GET: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  POST: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
  PUT: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  DELETE: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  PATCH: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
};

export function ApiIntelligencePage() {
  const { activeRepo } = useRepository();
  const [endpoints, setEndpoints] = useState([]);
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadEndpoints() {
      if (!activeRepo) return;
      try {
        setLoading(true);
        let url = `/api-intelligence/${activeRepo._id}?`;
        if (methodFilter !== 'ALL') url += `method=${methodFilter}&`;
        if (search) url += `search=${encodeURIComponent(search)}&`;

        const res = await api.get(url);
        setEndpoints(res.data.endpoints || []);
      } catch (err) {
        console.error('Failed to load endpoints:', err);
      } finally {
        setLoading(false);
      }
    }
    loadEndpoints();
  }, [activeRepo, methodFilter, search]);

  const handleExportOpenApi = () => {
    if (!activeRepo) return;
    window.open(`/api/api-intelligence/${activeRepo._id}/openapi`, '_blank');
  };

  if (!activeRepo) {
    return (
      <EmptyState
        icon={Webhook}
        title="No Repository Selected"
        description="Select a repository to discover Express routes and API intelligence contracts."
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Webhook className="w-6 h-6 text-cyan-400" />
            API Intelligence & Endpoint Discovery
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            AST-discovered Express endpoints, parameter schemas, middleware chains, and OpenAPI 3.0 export.
          </p>
        </div>
        <GlassButton onClick={handleExportOpenApi} size="md">
          <Download className="w-4 h-4 text-cyan-300" />
          Export OpenAPI 3.0 JSON
        </GlassButton>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:w-80 relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search endpoint path or handler..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900/60 border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-500/40"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {['ALL', 'GET', 'POST', 'PUT', 'DELETE', 'PATCH'].map((m) => (
            <button
              key={m}
              onClick={() => setMethodFilter(m)}
              className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                methodFilter === m
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'bg-slate-900/40 text-slate-400 hover:text-white border border-white/5'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Endpoints Table / Cards */}
      {loading ? (
        <SkeletonLoader count={4} />
      ) : endpoints.length === 0 ? (
        <EmptyState
          icon={Webhook}
          title="No API Endpoints Detected"
          description="No Express route definitions found matching your current filter."
        />
      ) : (
        <div className="space-y-3">
          {endpoints.map((ep) => {
            const methodStyle = METHOD_COLORS[ep.method] || 'bg-slate-500/10 text-slate-300 border-slate-500/20';

            return (
              <GlassCard key={ep._id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className={`px-2 py-0.5 rounded text-[11px] font-extrabold border ${methodStyle}`}>
                      {ep.method}
                    </span>
                    <span className="font-mono text-sm font-bold text-white truncate">{ep.path}</span>
                    {ep.authRequired && (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-semibold">
                        <Lock className="w-3 h-3" />
                        {ep.authType}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    <span>
                      Handler: <strong className="text-slate-200">{ep.handlerName}</strong>
                    </span>
                    <span>•</span>
                    <span className="font-mono text-cyan-300 text-[11px] truncate max-w-xs">
                      {ep.filePath}:{ep.lineNumber}
                    </span>
                  </div>
                </div>

                {/* Middleware Tags */}
                {ep.middleware?.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {ep.middleware.map((m, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded text-[10px] font-semibold bg-white/5 border border-white/10 text-slate-300"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}


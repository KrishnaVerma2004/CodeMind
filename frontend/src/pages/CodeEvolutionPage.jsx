import React, { useState, useEffect } from 'react';
import {
  GitCompare,
  TrendingUp,
  History,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Shield,
  Layers,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../services/api.js';
import { useRepository } from '../context/RepositoryContext.jsx';
import { GlassCard } from '../components/glass/GlassCard.jsx';
import { GlassButton } from '../components/glass/GlassButton.jsx';
import { EmptyState } from '../components/glass/EmptyState.jsx';
import { SkeletonLoader } from '../components/glass/EmptyState.jsx';

export function CodeEvolutionPage() {
  const { activeRepo } = useRepository();
  const [trends, setTrends] = useState([]);
  const [snapshots, setSnapshots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadEvolution() {
      if (!activeRepo) return;
      try {
        setLoading(true);
        const [trendRes, snapRes] = await Promise.all([
          api.get(`/evolution/trends/${activeRepo._id}`),
          api.get(`/evolution/snapshots/${activeRepo._id}`),
        ]);
        setTrends(trendRes.data.trends || []);
        setSnapshots(snapRes.data.snapshots || []);
      } catch (err) {
        console.error('Failed to load evolution data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadEvolution();
  }, [activeRepo]);

  if (!activeRepo) {
    return (
      <EmptyState
        icon={GitCompare}
        title="No Repository Selected"
        description="Select a repository to track code evolution trends and historical snapshots."
      />
    );
  }

  const latestSnapshot = snapshots[0];

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <GitCompare className="w-6 h-6 text-cyan-400" />
            Code Evolution & Historical Analysis
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Fingerprint-based tracking of newly introduced, resolved, and persistent findings across runs.
          </p>
        </div>
      </div>

      {/* Evolution Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <GlassCard className="p-4 border-rose-500/30 bg-rose-500/5">
          <span className="text-xs font-semibold uppercase tracking-wider text-rose-400">
            Newly Introduced Findings
          </span>
          <div className="text-3xl font-extrabold text-white mt-2">
            {latestSnapshot?.newFingerprints?.length || 0}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Found in latest commit/analysis</p>
        </GlassCard>

        <GlassCard className="p-4 border-emerald-500/30 bg-emerald-500/5">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Resolved Findings
          </span>
          <div className="text-3xl font-extrabold text-white mt-2">
            {latestSnapshot?.resolvedFingerprints?.length || 0}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Successfully eliminated since last run</p>
        </GlassCard>

        <GlassCard className="p-4 border-amber-500/30 bg-amber-500/5">
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Persistent Findings
          </span>
          <div className="text-3xl font-extrabold text-white mt-2">
            {latestSnapshot?.persistentFingerprints?.length || 0}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Continuing from prior analyses</p>
        </GlassCard>
      </div>

      {/* Historical Score Trend Line Chart */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              Health & Security Score Trends Over Time
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Track code quality evolution across previous runs</p>
          </div>
        </div>

        {trends.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-xs text-slate-500">
            Run multiple analyses on this repository to observe historical trends.
          </div>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="overallScore"
                  name="Overall Health"
                  stroke="#06b6d4"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="securityScore"
                  name="Security"
                  stroke="#10b981"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                />
                <Line
                  type="monotone"
                  dataKey="codeQualityScore"
                  name="Quality"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </GlassCard>

      {/* Snapshot History Table */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <History className="w-4 h-4 text-cyan-400" />
          Analysis Snapshot History
        </h3>

        {snapshots.length === 0 ? (
          <GlassCard className="p-8 text-center text-xs text-slate-500">
            No historical snapshots recorded yet.
          </GlassCard>
        ) : (
          <div className="space-y-2">
            {snapshots.map((snap) => (
              <GlassCard key={snap._id} className="p-4 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-cyan-300">
                      Branch: {snap.branch || 'main'}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {new Date(snap.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span>Overall Score: <strong className="text-white">{snap.scores?.overallHealthScore || 0}%</strong></span>
                    <span>•</span>
                    <span>Findings: <strong className="text-white">{snap.metrics?.totalFindings || 0}</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/20 text-[10px] font-bold">
                    +{snap.newFingerprints?.length || 0} New
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[10px] font-bold">
                    -{snap.resolvedFingerprints?.length || 0} Resolved
                  </span>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


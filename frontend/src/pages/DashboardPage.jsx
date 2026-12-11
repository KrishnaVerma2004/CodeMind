import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Code2,
  Bug,
  AlertTriangle,
  FolderGit2,
  FileCode,
  Activity,
  ArrowRight,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useRepository } from '../context/RepositoryContext.jsx';
import { GlassCard } from '../components/glass/GlassCard.jsx';
import { GlassButton } from '../components/glass/GlassButton.jsx';
import { AnimatedMetricCard } from '../components/glass/AnimatedMetricCard.jsx';
import { StatusBadge } from '../components/glass/StatusBadge.jsx';
import { EmptyState } from '../components/glass/EmptyState.jsx';

const SEVERITY_COLORS = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#f59e0b',
  low: '#3b82f6',
};

export function DashboardPage() {
  const { activeWorkspace } = useAuth();
  const { repositories, activeRepo, activeAnalysis } = useRepository();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchDashboard() {
      if (!activeWorkspace) return;
      try {
        setLoading(true);
        const res = await api.get(`/dashboard?workspaceId=${activeWorkspace._id}`);
        setMetrics(res.data);
      } catch (err) {
        console.error('Failed to load dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, [activeWorkspace]);

  const scores = activeAnalysis?.scores || {
    overallHealthScore: metrics?.metrics?.averageOverallScore || 0,
    codeQualityScore: metrics?.metrics?.averageQualityScore || 0,
    securityScore: metrics?.metrics?.averageSecurityScore || 0,
    complexityScore: metrics?.metrics?.averageComplexityScore || 0,
    dependencyHealthScore: 85,
    testCoverageScore: 60,
  };

  const severityData = metrics?.severityDistribution
    ? [
        { name: 'Critical', value: metrics.severityDistribution.critical, color: SEVERITY_COLORS.critical },
        { name: 'High', value: metrics.severityDistribution.high, color: SEVERITY_COLORS.high },
        { name: 'Medium', value: metrics.severityDistribution.medium, color: SEVERITY_COLORS.medium },
        { name: 'Low', value: metrics.severityDistribution.low, color: SEVERITY_COLORS.low },
      ].filter((d) => d.value > 0)
    : [];

  const categoryData = (metrics?.categoryDistribution || []).slice(0, 5).map((c) => ({
    name: c.category.replace(/_/g, ' '),
    count: c.count,
  }));

  if (repositories.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-12">
        <EmptyState
          icon={FolderGit2}
          title="Welcome to CodeMind AI"
          description="To get started, import a GitHub repository URL or upload a project ZIP file for automated code intelligence."
          action={
            <GlassButton onClick={() => navigate('/new-analysis')} size="lg">
              <Sparkles className="w-4 h-4 text-cyan-300" />
              Analyze First Repository
            </GlassButton>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Software Intelligence Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time codebase health, security vulnerabilities, and architectural insights.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <GlassButton onClick={() => navigate('/new-analysis')} size="md">
            <Sparkles className="w-4 h-4 text-cyan-300" />
            New Analysis
          </GlassButton>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AnimatedMetricCard
          title="Total Repositories"
          value={metrics?.metrics?.totalRepositories || repositories.length}
          subtitle="Monitored in workspace"
          icon={FolderGit2}
          color="cyan"
        />
        <AnimatedMetricCard
          title="Analyzed Files"
          value={metrics?.metrics?.totalFiles || 0}
          subtitle={`${(metrics?.metrics?.totalLinesOfCode || 0).toLocaleString()} lines of code`}
          icon={FileCode}
          color="violet"
        />
        <AnimatedMetricCard
          title="Security Issues"
          value={metrics?.metrics?.securityIssues || 0}
          subtitle="Identified vulnerabilities"
          icon={ShieldCheck}
          color={metrics?.metrics?.securityIssues > 0 ? 'rose' : 'emerald'}
        />
        <AnimatedMetricCard
          title="Quality Findings"
          value={metrics?.metrics?.totalFindings || 0}
          subtitle={`${metrics?.metrics?.criticalFindings || 0} critical priority`}
          icon={Bug}
          color="amber"
        />
      </div>

      {/* Health Scores Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            Project Health & Audit Scores
          </h2>
          {activeRepo && (
            <span className="text-xs text-slate-400">
              Active Repository: <strong className="text-slate-200">{activeRepo.name}</strong>
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Overall Health', score: scores.overallHealthScore, color: 'text-cyan-400', bar: 'bg-cyan-500' },
            { label: 'Security Score', score: scores.securityScore, color: scores.securityScore > 75 ? 'text-emerald-400' : 'text-rose-400', bar: scores.securityScore > 75 ? 'bg-emerald-500' : 'bg-rose-500' },
            { label: 'Code Quality', score: scores.codeQualityScore, color: 'text-violet-400', bar: 'bg-violet-500' },
            { label: 'Complexity', score: scores.complexityScore, color: 'text-blue-400', bar: 'bg-blue-500' },
            { label: 'Dependencies', score: scores.dependencyHealthScore, color: 'text-teal-400', bar: 'bg-teal-500' },
            { label: 'Test Coverage', score: scores.testCoverageScore, color: 'text-amber-400', bar: 'bg-amber-500' },
          ].map((item, idx) => (
            <GlassCard key={idx} className="p-4 flex flex-col justify-between">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{item.label}</span>
              <div className="my-3">
                <span className={`text-2xl font-extrabold ${item.color}`}>{item.score}%</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div className={`h-full ${item.bar} rounded-full transition-all duration-700`} style={{ width: `${item.score}%` }} />
              </div>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* Visual Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Severity Distribution */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Findings by Severity
            </h3>
            <span className="text-xs text-slate-400">{metrics?.metrics?.totalFindings || 0} Total</span>
          </div>

          {severityData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-500">
              No findings recorded in current analysis.
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                  >
                    {severityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col gap-2 ml-4">
                {severityData.map((s) => (
                  <div key={s.name} className="flex items-center gap-2 text-xs">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                    <span className="text-slate-300">{s.name}:</span>
                    <span className="font-bold text-white">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </GlassCard>

        {/* Category Breakdown Bar Chart */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Code2 className="w-4 h-4 text-cyan-400" />
              Issue Categories
            </h3>
            <span className="text-xs text-slate-400">Top Categories</span>
          </div>

          {categoryData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-500">
              No category data recorded yet.
            </div>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} layout="vertical" margin={{ left: 20 }}>
                  <XAxis type="number" stroke="#64748b" fontSize={11} />
                  <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={11} width={100} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" fill="#06b6d4" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </GlassCard>
      </div>

      {/* Active Repository Executive Summary */}
      {activeAnalysis && (
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
            <div>
              <h3 className="text-base font-bold text-white">Executive Architecture Summary</h3>
              <p className="text-xs text-slate-400 mt-0.5">Synthesized by CodeMind AI Analysis Pipeline</p>
            </div>
            <GlassButton onClick={() => navigate('/code-review')} variant="secondary" size="sm">
              View Review Findings
              <ArrowRight className="w-3.5 h-3.5" />
            </GlassButton>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed mb-6">
            {activeAnalysis.summary || 'Codebase analysis complete. Review findings across categories.'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">Key Strengths</h4>
              <ul className="space-y-1 text-xs text-slate-300">
                {(activeAnalysis.keyStrengths || ['Modular components architecture', 'Clean module structure']).map(
                  (s, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      {s}
                    </li>
                  )
                )}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20">
              <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 mb-2">Key Risks</h4>
              <ul className="space-y-1 text-xs text-slate-300">
                {(activeAnalysis.keyRisks || ['No critical architecture risks identified.']).map((r, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
}


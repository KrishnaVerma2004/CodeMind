import React, { useState } from 'react';
import {
  FileText,
  Download,
  ShieldCheck,
  Activity,
  CheckCircle2,
  FileCode,
  Calendar,
  Sparkles,
} from 'lucide-react';
import api from '../services/api.js';
import { useRepository } from '../context/RepositoryContext.jsx';
import { GlassCard } from '../components/glass/GlassCard.jsx';
import { GlassButton } from '../components/glass/GlassButton.jsx';
import { EmptyState } from '../components/glass/EmptyState.jsx';

export function ReportsPage() {
  const { activeRepo, activeAnalysis } = useRepository();
  const [downloading, setDownloading] = useState(false);

  const handleDownloadPdf = async () => {
    if (!activeAnalysis?._id) return;
    setDownloading(true);
    try {
      window.open(`/api/reports/${activeAnalysis._id}/pdf`, '_blank');
    } catch (err) {
      alert(`Failed to download report: ${err.message}`);
    } finally {
      setDownloading(false);
    }
  };

  if (!activeRepo || !activeAnalysis) {
    return (
      <EmptyState
        icon={FileText}
        title="No Analysis Report Available"
        description="Run an analysis on a repository to generate and download comprehensive technical PDF audit reports."
      />
    );
  }

  const scores = activeAnalysis.scores || {};
  const metrics = activeAnalysis.metrics || {};

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-cyan-400" />
            Software Intelligence Audit Report
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Formal engineering audit documentation, score formulas, and executive summary export.
          </p>
        </div>
        <GlassButton onClick={handleDownloadPdf} loading={downloading} size="md">
          <Download className="w-4 h-4 text-cyan-300" />
          Download PDF Audit Report
        </GlassButton>
      </div>

      {/* Report Preview Document */}
      <GlassCard className="p-8 space-y-6 border border-white/15">
        {/* Document Header */}
        <div className="flex items-start justify-between pb-6 border-b border-white/10">
          <div>
            <div className="text-xs uppercase font-extrabold text-cyan-400 tracking-wider">
              CodeMind AI • Software Intelligence
            </div>
            <h2 className="text-2xl font-extrabold text-white mt-1">{activeRepo.name}</h2>
            <div className="flex items-center gap-3 text-xs text-slate-400 mt-2">
              <span>Branch: <strong className="text-slate-200">{activeAnalysis.branch || 'main'}</strong></span>
              <span>•</span>
              <span>Audit Run: <strong className="text-slate-200">{new Date(activeAnalysis.createdAt).toLocaleDateString()}</strong></span>
              <span>•</span>
              <span>Tech Stack: <strong className="text-slate-200">{activeRepo.techStack?.join(', ') || 'JavaScript'}</strong></span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-extrabold text-cyan-400">{scores.overallHealthScore || 0}%</div>
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Overall Health</span>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">Executive Summary</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            {activeAnalysis.summary ||
              `The repository comprises ${metrics.totalFiles || 0} source files and ${metrics.linesOfCode || 0} lines of code. Static AST and security analysis identified ${metrics.totalFindings || 0} findings, of which ${metrics.criticalFindings || 0} are critical.`}
          </p>
        </div>

        {/* Architecture & Design Overview */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
            Architecture & Design Pattern
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            {activeAnalysis.architectureOverview ||
              'Standard modular architecture with defined component boundaries and Express endpoint structures.'}
          </p>
        </div>

        {/* Key Scores Grid */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">Health Scores Breakdown</h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Security Score', score: scores.securityScore, color: 'text-emerald-400' },
              { label: 'Code Quality', score: scores.codeQualityScore, color: 'text-cyan-400' },
              { label: 'Complexity', score: scores.complexityScore, color: 'text-blue-400' },
              { label: 'Dependencies', score: scores.dependencyHealthScore, color: 'text-teal-400' },
              { label: 'Test Coverage', score: scores.testCoverageScore, color: 'text-amber-400' },
            ].map((s, i) => (
              <div key={i} className="p-3 rounded-xl bg-slate-900/60 border border-white/10 text-center">
                <span className={`text-xl font-extrabold ${s.color}`}>{s.score}%</span>
                <span className="text-[10px] text-slate-400 block mt-1 uppercase font-semibold">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Findings Summary Table */}
        <div className="space-y-2 border-t border-white/10 pt-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">Findings Summary</h3>
          <div className="grid grid-cols-4 gap-2 text-center text-xs">
            <div className="p-2 rounded-lg bg-rose-500/10 text-rose-300 border border-rose-500/20">
              <span className="font-bold">{metrics.criticalFindings || 0}</span> Critical
            </div>
            <div className="p-2 rounded-lg bg-orange-500/10 text-orange-300 border border-orange-500/20">
              <span className="font-bold">{metrics.highFindings || 0}</span> High
            </div>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/20">
              <span className="font-bold">{metrics.mediumFindings || 0}</span> Medium
            </div>
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-300 border border-blue-500/20">
              <span className="font-bold">{metrics.lowFindings || 0}</span> Low
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}


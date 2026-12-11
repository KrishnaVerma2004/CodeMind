import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  KeyRound,
  AlertTriangle,
  Lock,
  FileCode,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import api from '../services/api.js';
import { useRepository } from '../context/RepositoryContext.jsx';
import { GlassCard } from '../components/glass/GlassCard.jsx';
import { GlassButton } from '../components/glass/GlassButton.jsx';
import { SeverityBadge } from '../components/glass/StatusBadge.jsx';
import { DiffViewer } from '../components/glass/DiffViewer.jsx';
import { EmptyState } from '../components/glass/EmptyState.jsx';
import { SkeletonLoader } from '../components/glass/EmptyState.jsx';

export function SecurityCenterPage() {
  const { activeRepo, activeAnalysis } = useRepository();
  const [securityData, setSecurityData] = useState(null);
  const [activeFinding, setActiveFinding] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSecurity() {
      if (!activeAnalysis?._id) return;
      try {
        setLoading(true);
        const res = await api.get(`/security/${activeAnalysis._id}`);
        setSecurityData(res.data);
        if (res.data.findings?.length > 0) {
          setActiveFinding(res.data.findings[0]);
        }
      } catch (err) {
        console.error('Failed to load security findings:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchSecurity();
  }, [activeAnalysis?._id]);

  if (!activeRepo) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="No Repository Selected"
        description="Select a repository to run secret scanning and vulnerability checks."
      />
    );
  }

  const findings = securityData?.findings || [];
  const summary = securityData?.summary || { critical: 0, high: 0, medium: 0, low: 0 };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-rose-400" />
            Advanced Security Analyzer
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Real-time secret scanning, OWASP Top 10 vulnerability checks, and AST injection analysis.
          </p>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <GlassCard className="p-4 border-rose-500/30 bg-rose-500/5">
          <div className="text-xs font-semibold uppercase tracking-wider text-rose-400">Critical Risks</div>
          <div className="text-3xl font-extrabold text-white mt-2">{summary.critical}</div>
          <p className="text-[11px] text-slate-400 mt-1">Exposed keys & RCE patterns</p>
        </GlassCard>

        <GlassCard className="p-4 border-orange-500/30 bg-orange-500/5">
          <div className="text-xs font-semibold uppercase tracking-wider text-orange-400">High Risks</div>
          <div className="text-3xl font-extrabold text-white mt-2">{summary.high}</div>
          <p className="text-[11px] text-slate-400 mt-1">Potential XSS & Injection</p>
        </GlassCard>

        <GlassCard className="p-4 border-amber-500/30 bg-amber-500/5">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">Medium Risks</div>
          <div className="text-3xl font-extrabold text-white mt-2">{summary.medium}</div>
          <p className="text-[11px] text-slate-400 mt-1">Configuration weaknesses</p>
        </GlassCard>

        <GlassCard className="p-4 border-blue-500/30 bg-blue-500/5">
          <div className="text-xs font-semibold uppercase tracking-wider text-blue-400">Low / Info</div>
          <div className="text-3xl font-extrabold text-white mt-2">{summary.low}</div>
          <p className="text-[11px] text-slate-400 mt-1">Best practice audits</p>
        </GlassCard>
      </div>

      {/* Security Findings & Detail View */}
      {loading ? (
        <SkeletonLoader count={4} />
      ) : findings.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="Zero Vulnerabilities Detected"
          description="Congratulations! No hardcoded secrets, injection vectors, or dangerous AST patterns were identified."
        />
      ) : (
        <div className="grid grid-cols-12 gap-5">
          {/* List */}
          <div className="col-span-12 lg:col-span-5 space-y-2.5">
            {findings.map((f) => {
              const isActive = activeFinding?._id === f._id;
              return (
                <div
                  key={f._id}
                  onClick={() => setActiveFinding(f)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer backdrop-blur-md ${
                    isActive
                      ? 'bg-rose-950/20 border-rose-500/40 shadow-lg shadow-rose-500/10'
                      : 'bg-slate-900/50 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <h4 className="text-xs font-bold text-white truncate max-w-[260px]">{f.title}</h4>
                    <SeverityBadge severity={f.severity} />
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mb-1">
                    {f.filePath}:{f.lineNumber}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold uppercase">
                    <span>{f.detectionMethod}</span>
                    <span className="text-emerald-400 font-bold">{f.verificationStatus}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Details */}
          <div className="col-span-12 lg:col-span-7">
            {activeFinding && (
              <GlassCard className="p-6 space-y-5 sticky top-20">
                <div className="pb-4 border-b border-white/10 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-extrabold text-white leading-snug">{activeFinding.title}</h3>
                    <SeverityBadge severity={activeFinding.severity} />
                  </div>
                  <div className="text-xs font-mono text-cyan-300">
                    {activeFinding.filePath}:{activeFinding.lineNumber}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">Vulnerability Impact</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{activeFinding.description}</p>
                </div>

                {activeFinding.technicalExplanation && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                      Technical Explanation (OWASP / CWE)
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed">{activeFinding.technicalExplanation}</p>
                  </div>
                )}

                {activeFinding.recommendation && (
                  <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 mb-1">Remediation Steps</h4>
                    <p className="text-xs text-slate-200 leading-relaxed">{activeFinding.recommendation}</p>
                  </div>
                )}

                {activeFinding.codeSnippet?.original && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">Remediated Code</h4>
                    <DiffViewer
                      original={activeFinding.codeSnippet.original}
                      modified={activeFinding.codeSnippet.suggestedFix || activeFinding.codeSnippet.original}
                    />
                  </div>
                )}
              </GlassCard>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


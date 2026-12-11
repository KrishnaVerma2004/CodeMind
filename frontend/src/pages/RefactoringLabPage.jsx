import React, { useState, useEffect } from 'react';
import {
  Wand2,
  Sparkles,
  Check,
  X,
  Copy,
  Download,
  AlertTriangle,
  Zap,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import api from '../services/api.js';
import { useRepository } from '../context/RepositoryContext.jsx';
import { GlassCard } from '../components/glass/GlassCard.jsx';
import { GlassButton } from '../components/glass/GlassButton.jsx';
import { DiffViewer } from '../components/glass/DiffViewer.jsx';
import { EmptyState } from '../components/glass/EmptyState.jsx';

export function RefactoringLabPage() {
  const { activeRepo } = useRepository();
  const [tree, setTree] = useState([]);
  const [selectedFilePath, setSelectedFilePath] = useState('');
  const [focus, setFocus] = useState('simplification'); // 'simplification' | 'performance' | 'error_handling' | 'maintainability'
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadTree() {
      if (!activeRepo) return;
      try {
        const res = await api.get(`/repositories/${activeRepo._id}/tree`);
        const files = flattenFiles(res.data.tree || []);
        setTree(files);
        if (files.length > 0 && !selectedFilePath) {
          setSelectedFilePath(files[0].path);
        }
      } catch (err) {
        console.error('Failed to load files:', err);
      }
    }
    loadTree();
  }, [activeRepo]);

  function flattenFiles(nodes) {
    let result = [];
    nodes.forEach((n) => {
      if (n.type === 'file' && (n.path.endsWith('.js') || n.path.endsWith('.jsx'))) {
        result.push(n);
      } else if (n.children) {
        result = result.concat(flattenFiles(n.children));
      }
    });
    return result;
  }

  const handleRequestRefactor = async () => {
    if (!activeRepo || !selectedFilePath) return;
    setLoading(true);
    setSuggestion(null);

    try {
      const res = await api.post('/refactoring/suggest', {
        repositoryId: activeRepo._id,
        filePath: selectedFilePath,
        focus,
      });
      setSuggestion(res.data.suggestion);
    } catch (err) {
      alert(`Refactoring suggestion failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!suggestion?._id) return;
    try {
      const res = await api.patch(`/refactoring/${suggestion._id}/status`, { status: newStatus });
      setSuggestion(res.data.suggestion);
    } catch (err) {
      alert(`Status update failed: ${err.message}`);
    }
  };

  const handleCopy = () => {
    if (!suggestion?.refactoredCode) return;
    navigator.clipboard.writeText(suggestion.refactoredCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!suggestion?.refactoredCode) return;
    const blob = new Blob([suggestion.refactoredCode], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `refactored-${selectedFilePath.split('/').pop()}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!activeRepo) {
    return (
      <EmptyState
        icon={Wand2}
        title="No Repository Selected"
        description="Select a repository to explore AI-guided code simplification and refactoring."
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Wand2 className="w-6 h-6 text-cyan-400" />
            AI Refactoring Assistant & Modernizer
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Safely optimize functions, remove cognitive complexity, and preview code diffs with side-effect analysis.
          </p>
        </div>
      </div>

      {/* Configuration Card */}
      <GlassCard className="p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Target Source File</label>
            <select
              value={selectedFilePath}
              onChange={(e) => setSelectedFilePath(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-cyan-500/40"
            >
              {tree.map((f) => (
                <option key={f.path} value={f.path}>
                  {f.path}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Optimization Focus</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'simplification', label: 'Simplification' },
                { id: 'performance', label: 'Performance' },
                { id: 'error_handling', label: 'Error Handling' },
                { id: 'maintainability', label: 'Maintainability' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFocus(item.id)}
                  className={`py-2 px-2 text-xs font-semibold rounded-lg border truncate transition-all ${
                    focus === item.id
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                      : 'bg-white/5 text-slate-400 border-white/10'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <GlassButton onClick={handleRequestRefactor} loading={loading} size="md">
            <Sparkles className="w-4 h-4 text-cyan-300" />
            {loading ? 'Analyzing & Refactoring...' : 'Synthesize Refactoring'}
          </GlassButton>
        </div>
      </GlassCard>

      {/* Refactoring Recommendation View */}
      {suggestion && (
        <GlassCard className="p-6 space-y-5">
          <div className="flex items-start justify-between pb-4 border-b border-white/10">
            <div>
              <h3 className="text-base font-extrabold text-white">{suggestion.title}</h3>
              <p className="text-xs text-slate-400 mt-1">{suggestion.explanation}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs px-2.5 py-1 rounded-md uppercase font-bold bg-white/5 border border-white/10 text-slate-300">
                {suggestion.status}
              </span>
            </div>
          </div>

          {/* Diff Viewer */}
          <div>
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Side-by-Side Code Diff
            </h4>
            <DiffViewer original={suggestion.originalCode} modified={suggestion.refactoredCode} />
          </div>

          {/* Benefits & Side Effects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">Expected Benefits</h4>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {(suggestion.benefits || []).map((b, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-2">Potential Side Effects</h4>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {(suggestion.potentialSideEffects || []).map((se, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    {se}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors border border-white/10"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy Code'}
              </button>

              <button
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors border border-white/10"
              >
                <Download className="w-3.5 h-3.5" />
                Download Modified File
              </button>
            </div>

            <div className="flex items-center gap-2">
              <GlassButton
                onClick={() => handleStatusChange('rejected')}
                variant="ghost"
                size="sm"
                className="text-rose-400 hover:text-rose-300"
              >
                <X className="w-4 h-4" /> Reject
              </GlassButton>
              <GlassButton onClick={() => handleStatusChange('accepted')} size="sm">
                <Check className="w-4 h-4" /> Accept Suggestion
              </GlassButton>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
}


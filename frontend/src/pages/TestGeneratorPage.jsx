import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import {
  FlaskConical,
  Sparkles,
  Download,
  Copy,
  Check,
  CheckCircle2,
  FileCode,
  Layers,
  AlertCircle,
} from 'lucide-react';
import api from '../services/api.js';
import { useRepository } from '../context/RepositoryContext.jsx';
import { GlassCard } from '../components/glass/GlassCard.jsx';
import { GlassButton } from '../components/glass/GlassButton.jsx';
import { EmptyState } from '../components/glass/EmptyState.jsx';

export function TestGeneratorPage() {
  const { activeRepo } = useRepository();
  const [tree, setTree] = useState([]);
  const [selectedFilePath, setSelectedFilePath] = useState('');
  const [targetFunction, setTargetFunction] = useState('');
  const [framework, setFramework] = useState('Jest');
  const [generating, setGenerating] = useState(false);
  const [generatedTest, setGeneratedTest] = useState(null);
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

  const handleGenerate = async () => {
    if (!activeRepo || !selectedFilePath) return;
    setGenerating(true);
    setGeneratedTest(null);

    try {
      const res = await api.post('/tests/generate', {
        repositoryId: activeRepo._id,
        filePath: selectedFilePath,
        targetFunction,
        framework,
      });
      setGeneratedTest(res.data.testRecord);
    } catch (err) {
      alert(`Test generation failed: ${err.message}`);
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!generatedTest?.generatedCode) return;
    navigator.clipboard.writeText(generatedTest.generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!generatedTest?.generatedCode) return;
    const blob = new Blob([generatedTest.generatedCode], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedFilePath.replace(/\.[^/.]+$/, '')}.test.js`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!activeRepo) {
    return (
      <EmptyState
        icon={FlaskConical}
        title="No Repository Selected"
        description="Select a repository to generate automated Jest and RTL test suites."
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <FlaskConical className="w-6 h-6 text-cyan-400" />
            Automated Test Generator
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            AI-driven Jest and React Testing Library generation with edge cases, negative tests, and mocked dependencies.
          </p>
        </div>
      </div>

      {/* Configuration Card */}
      <GlassCard className="p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Target Function (Optional)</label>
            <input
              type="text"
              placeholder="e.g. calculateScores or App"
              value={targetFunction}
              onChange={(e) => setTargetFunction(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-cyan-500/40"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Test Framework</label>
            <div className="flex gap-2">
              {['Jest', 'React Testing Library'].map((fw) => (
                <button
                  key={fw}
                  type="button"
                  onClick={() => setFramework(fw)}
                  className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition-all ${
                    framework === fw
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                      : 'bg-white/5 text-slate-400 border-white/10'
                  }`}
                >
                  {fw}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <GlassButton onClick={handleGenerate} loading={generating} size="md">
            <Sparkles className="w-4 h-4 text-cyan-300" />
            {generating ? 'Generating Test Suite...' : 'Generate Tests'}
          </GlassButton>
        </div>
      </GlassCard>

      {/* Generated Test Results */}
      {generatedTest && (
        <div className="space-y-4">
          {/* Test Cases Overview Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(generatedTest.testCases || []).map((tc, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-white/10 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white truncate">{tc.title}</span>
                  <span className="text-[10px] uppercase font-bold text-cyan-400 px-1.5 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20">
                    {tc.testType}
                  </span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">{tc.description}</p>
              </div>
            ))}
          </div>

          {/* Test Code Preview in Monaco */}
          <GlassCard className="p-4 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <span className="text-xs font-bold text-slate-300">
                Generated Test Suite ({generatedTest.testFramework})
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors border border-white/10"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy Test'}
                </button>

                <GlassButton onClick={handleDownload} size="sm">
                  <Download className="w-3.5 h-3.5" />
                  Download Test File
                </GlassButton>
              </div>
            </div>

            <div className="h-96 rounded-xl overflow-hidden border border-white/10">
              <Editor
                height="100%"
                theme="vs-dark"
                language="javascript"
                value={generatedTest.generatedCode}
                options={{
                  readOnly: true,
                  fontSize: 13,
                  fontFamily: "'JetBrains Mono', monospace",
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                }}
              />
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}


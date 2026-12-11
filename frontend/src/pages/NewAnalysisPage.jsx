import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileArchive,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  GitBranch,
  FolderGit2,
} from 'lucide-react';

function GithubIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useRepository } from '../context/RepositoryContext.jsx';
import { GlassCard } from '../components/glass/GlassCard.jsx';
import { GlassButton } from '../components/glass/GlassButton.jsx';
import { GlassInput } from '../components/glass/GlassInput.jsx';

export function NewAnalysisPage() {
  const { activeWorkspace } = useAuth();
  const { refreshRepositories, selectRepository } = useRepository();
  const [tab, setTab] = useState('github'); // 'github' | 'upload'
  const [githubUrl, setGithubUrl] = useState('');
  const [branch, setBranch] = useState('main');
  const [selectedFile, setSelectedFile] = useState(null);
  const [repoName, setRepoName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const navigate = useNavigate();

  const handleGithubSubmit = async (e) => {
    e.preventDefault();
    if (!githubUrl.trim()) return setError('Please enter a GitHub repository URL.');
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/repositories/github', {
        githubUrl: githubUrl.trim(),
        branch: branch.trim() || 'main',
        workspaceId: activeWorkspace?._id,
      });

      await refreshRepositories();
      selectRepository(res.data.repository);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to import GitHub repository.');
    } finally {
      setLoading(false);
    }
  };

  const handleZipSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) return setError('Please select a .zip archive file.');
    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('archive', selectedFile);
      formData.append('workspaceId', activeWorkspace?._id);
      if (repoName.trim()) formData.append('name', repoName.trim());

      const res = await api.post('/repositories/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      await refreshRepositories();
      selectRepository(res.data.repository);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to extract and upload ZIP repository.');
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.zip')) {
        setSelectedFile(file);
        if (!repoName) setRepoName(file.name.replace('.zip', ''));
        setError('');
      } else {
        setError('Only .zip archive files are accepted.');
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">New Codebase Analysis</h1>
        <p className="text-sm text-slate-400 mt-1">
          Import a public or authenticated GitHub repository or drag-and-drop a local project ZIP archive.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex p-1 bg-slate-900/60 rounded-xl border border-white/10 backdrop-blur-md">
        <button
          onClick={() => {
            setTab('github');
            setError('');
          }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold transition-all ${
            tab === 'github'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <GithubIcon className="w-4 h-4" />
          GitHub Repository
        </button>
        <button
          onClick={() => {
            setTab('upload');
            setError('');
          }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold transition-all ${
            tab === 'upload'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <UploadCloud className="w-4 h-4" />
          Local ZIP Upload
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* GitHub Tab Form */}
      {tab === 'github' && (
        <GlassCard className="p-6">
          <form onSubmit={handleGithubSubmit} className="space-y-4">
            <GlassInput
              label="GitHub Repository URL"
              placeholder="https://github.com/facebook/react or https://github.com/expressjs/express"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              icon={GithubIcon}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <GlassInput
                label="Target Branch (Default: main)"
                placeholder="main or master"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
              />
              <div className="flex flex-col justify-end">
                <p className="text-[11px] text-slate-400 leading-normal">
                  CodeMind AI will fetch repository files via GitHub REST API, parse the AST, and run full static and security analysis.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <GlassButton type="submit" loading={loading} className="w-full" size="lg">
                <Sparkles className="w-4 h-4 text-cyan-300" />
                {loading ? 'Fetching & Analyzing Codebase...' : 'Import and Start Analysis'}
              </GlassButton>
            </div>
          </form>
        </GlassCard>
      )}

      {/* ZIP Upload Tab Form */}
      {tab === 'upload' && (
        <GlassCard className="p-6">
          <form onSubmit={handleZipSubmit} className="space-y-4">
            <GlassInput
              label="Project / Repository Name (Optional)"
              placeholder="e.g. My-MERN-App"
              value={repoName}
              onChange={(e) => setRepoName(e.target.value)}
            />

            {/* Drag & Drop Area */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
                dragActive
                  ? 'border-cyan-400 bg-cyan-500/10'
                  : selectedFile
                  ? 'border-emerald-500/40 bg-emerald-500/5'
                  : 'border-white/15 bg-slate-900/40 hover:border-white/30'
              }`}
              onClick={() => document.getElementById('file-upload').click()}
            >
              <input
                id="file-upload"
                type="file"
                accept=".zip"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setSelectedFile(e.target.files[0]);
                    if (!repoName) setRepoName(e.target.files[0].name.replace('.zip', ''));
                    setError('');
                  }
                }}
              />

              {selectedFile ? (
                <div className="flex flex-col items-center gap-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                  <div className="text-sm font-bold text-white">{selectedFile.name}</div>
                  <div className="text-xs text-slate-400">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for safe extraction
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <UploadCloud className="w-10 h-10 text-slate-400" />
                  <div className="text-sm font-semibold text-white">Drag and drop repository ZIP here</div>
                  <div className="text-xs text-slate-400">or click to browse from your computer (Max 50MB)</div>
                </div>
              )}
            </div>

            <div className="p-3 rounded-xl bg-slate-900/40 border border-white/5 text-[11px] text-slate-400 space-y-1">
              <div className="font-semibold text-slate-300">Security & Sandboxing Assurance:</div>
              <div>• Uploaded source code is never executed in the application process.</div>
              <div>• Zip Slip path traversal and decompression bomb protection enforced.</div>
            </div>

            <div className="pt-2">
              <GlassButton type="submit" loading={loading} disabled={!selectedFile} className="w-full" size="lg">
                <Sparkles className="w-4 h-4 text-cyan-300" />
                {loading ? 'Extracting & Running Intelligence Pipeline...' : 'Upload & Start Analysis'}
              </GlassButton>
            </div>
          </form>
        </GlassCard>
      )}
    </div>
  );
}

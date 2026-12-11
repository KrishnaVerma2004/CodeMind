import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import {
  Folder,
  FolderOpen,
  FileCode,
  Search,
  Sparkles,
  Info,
  Copy,
  Check,
  ChevronRight,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import api from '../services/api.js';
import { useRepository } from '../context/RepositoryContext.jsx';
import { GlassCard } from '../components/glass/GlassCard.jsx';
import { GlassButton } from '../components/glass/GlassButton.jsx';
import { EmptyState } from '../components/glass/EmptyState.jsx';

function TreeNode({ node, onSelectFile, selectedPath, depth = 0 }) {
  const [open, setOpen] = useState(depth === 0);

  if (node.type === 'directory') {
    return (
      <div className="select-none text-xs">
        <div
          onClick={() => setOpen(!open)}
          className="flex items-center gap-1.5 py-1 px-2 rounded-md hover:bg-white/5 cursor-pointer text-slate-300 transition-colors"
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
        >
          {open ? <ChevronDown className="w-3.5 h-3.5 text-slate-500" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
          {open ? <FolderOpen className="w-3.5 h-3.5 text-cyan-400" /> : <Folder className="w-3.5 h-3.5 text-cyan-400" />}
          <span className="font-medium truncate">{node.name}</span>
        </div>
        {open && node.children && (
          <div>
            {node.children.map((child) => (
              <TreeNode
                key={child.path}
                node={child}
                onSelectFile={onSelectFile}
                selectedPath={selectedPath}
                depth={depth + 1}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  const isSelected = selectedPath === node.path;

  return (
    <div
      onClick={() => onSelectFile(node)}
      className={`flex items-center gap-2 py-1 px-2 rounded-md cursor-pointer text-xs transition-colors select-none ${
        isSelected
          ? 'bg-cyan-500/20 text-cyan-300 font-semibold border-l-2 border-cyan-400'
          : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
      }`}
      style={{ paddingLeft: `${depth * 12 + 20}px` }}
    >
      <FileCode className={`w-3.5 h-3.5 ${isSelected ? 'text-cyan-400' : 'text-slate-500'}`} />
      <span className="truncate">{node.name}</span>
    </div>
  );
}

export function CodeExplorerPage() {
  const { activeRepo } = useRepository();
  const [tree, setTree] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileContent, setFileContent] = useState('');
  const [fileMeta, setFileMeta] = useState(null);
  const [search, setSearch] = useState('');
  const [loadingContent, setLoadingContent] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const [aiExplanation, setAiExplanation] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadTree() {
      if (!activeRepo) return;
      try {
        const res = await api.get(`/repositories/${activeRepo._id}/tree`);
        setTree(res.data.tree || []);
        // Auto-select first file if available
        const firstFile = findFirstFile(res.data.tree || []);
        if (firstFile) handleSelectFile(firstFile);
      } catch (err) {
        console.error('Failed to load file tree:', err);
      }
    }
    loadTree();
  }, [activeRepo]);

  function findFirstFile(nodes) {
    for (const node of nodes) {
      if (node.type === 'file') return node;
      if (node.children) {
        const found = findFirstFile(node.children);
        if (found) return found;
      }
    }
    return null;
  }

  const handleSelectFile = async (node) => {
    if (!activeRepo || !node.path) return;
    setSelectedFile(node);
    setLoadingContent(true);
    setAiExplanation('');

    try {
      const res = await api.get(
        `/repositories/${activeRepo._id}/files/content?filePath=${encodeURIComponent(node.path)}`
      );
      setFileContent(res.data.file.content);
      setFileMeta(res.data.file);
    } catch (err) {
      console.error('Failed to read file:', err);
      setFileContent(`// Error loading file: ${err.message}`);
    } finally {
      setLoadingContent(false);
    }
  };

  const handleExplainFile = async () => {
    if (!selectedFile || !activeRepo) return;
    setExplaining(true);
    setAiExplanation('');

    try {
      const prompt = `Explain the architecture, key responsibilities, and logic of file: ${selectedFile.path}`;
      const res = await api.post(`/chat/${activeRepo._id}`, { question: prompt });
      setAiExplanation(res.data.message.content);
    } catch (err) {
      setAiExplanation(`Failed to generate explanation: ${err.message}`);
    } finally {
      setExplaining(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(fileContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!activeRepo) {
    return (
      <EmptyState
        icon={FileCode}
        title="No Repository Selected"
        description="Select a repository from the top navigation selector to explore source files."
      />
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-3">
      {/* Top File Meta Bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900/60 border border-white/10 rounded-xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <FileCode className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-semibold text-white truncate">
            {selectedFile ? selectedFile.path : 'Select a file to preview'}
          </span>
          {fileMeta && (
            <span className="text-[11px] text-slate-400 border-l border-white/10 pl-3">
              {fileMeta.lines} lines • {(fileMeta.sizeBytes / 1024).toFixed(1)} KB • {fileMeta.language}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {fileContent && (
            <>
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors border border-white/10"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>

              <GlassButton onClick={handleExplainFile} loading={explaining} size="sm">
                <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                Explain File
              </GlassButton>
            </>
          )}
        </div>
      </div>

      {/* Main Split: Tree (Left) and Editor (Right) */}
      <div className="flex-1 grid grid-cols-12 gap-3 min-h-0">
        {/* Left Tree Explorer */}
        <div className="col-span-12 md:col-span-4 lg:col-span-3 flex flex-col bg-slate-900/60 border border-white/10 rounded-xl overflow-hidden backdrop-blur-md">
          <div className="p-2.5 border-b border-white/10">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search files..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-950/60 border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-cyan-500/40"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            {tree.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500">No source files detected</div>
            ) : (
              tree.map((node) => (
                <TreeNode
                  key={node.path}
                  node={node}
                  onSelectFile={handleSelectFile}
                  selectedPath={selectedFile?.path}
                />
              ))
            )}
          </div>
        </div>

        {/* Right Monaco Editor */}
        <div className="col-span-12 md:col-span-8 lg:col-span-9 flex flex-col bg-slate-950 border border-white/10 rounded-xl overflow-hidden">
          {loadingContent ? (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-xs">
              <Loader2 className="w-6 h-6 animate-spin text-cyan-400 mr-2" />
              Loading file syntax...
            </div>
          ) : (
            <Editor
              height="100%"
              theme="vs-dark"
              language={fileMeta?.language || 'javascript'}
              value={fileContent}
              options={{
                readOnly: true,
                fontSize: 13,
                fontFamily: "'JetBrains Mono', monospace",
                minimap: { enabled: true },
                scrollBeyondLastLine: false,
                wordWrap: 'on',
                lineNumbers: 'on',
              }}
            />
          )}

          {/* AI Explanation Drawer / Overlay */}
          {aiExplanation && (
            <div className="border-t border-cyan-500/30 bg-midnight-900/95 p-4 max-h-48 overflow-y-auto backdrop-blur-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  CodeMind AI Architecture Explanation
                </span>
                <button
                  onClick={() => setAiExplanation('')}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Dismiss
                </button>
              </div>
              <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed">
                {aiExplanation}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


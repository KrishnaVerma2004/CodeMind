import React, { useState, useEffect, useRef } from 'react';
import {
  BotMessageSquare,
  Send,
  Sparkles,
  Trash2,
  Copy,
  Check,
  FileCode,
  Layers,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import api from '../services/api.js';
import { useRepository } from '../context/RepositoryContext.jsx';
import { GlassCard } from '../components/glass/GlassCard.jsx';
import { GlassButton } from '../components/glass/GlassButton.jsx';
import { EmptyState } from '../components/glass/EmptyState.jsx';

const SUGGESTED_QUESTIONS = [
  'Explain the overall project architecture.',
  'How is authentication implemented and verified?',
  'Where and how is the database configured?',
  'Which API route handles user registration?',
  'Explain the data flow between frontend and backend.',
  'Suggest performance optimizations for this codebase.',
];

export function AiAssistantPage() {
  const { activeRepo } = useRepository();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    async function loadHistory() {
      if (!activeRepo) return;
      try {
        const res = await api.get(`/chat/${activeRepo._id}`);
        setMessages(res.data.messages || []);
      } catch (err) {
        console.error('Failed to load chat history:', err);
      }
    }
    loadHistory();
  }, [activeRepo]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (questionText) => {
    const q = questionText || input;
    if (!q.trim() || !activeRepo || loading) return;

    const userMsg = { role: 'user', content: q, _id: `temp-${Date.now()}` };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post(`/chat/${activeRepo._id}`, { question: q });
      setMessages((prev) => [...prev, res.data.message]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Error retrieving grounded response: ${err.message}`,
          _id: `err-${Date.now()}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    if (!activeRepo) return;
    try {
      await api.delete(`/chat/${activeRepo._id}`);
      setMessages([]);
    } catch (err) {
      alert(`Failed to clear: ${err.message}`);
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!activeRepo) {
    return (
      <EmptyState
        icon={BotMessageSquare}
        title="No Repository Selected"
        description="Select a repository to chat with CodeMind AI using repository-aware RAG."
      />
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col max-w-5xl mx-auto space-y-3">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/60 border border-white/10 rounded-xl backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white">
            <BotMessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs font-bold text-white flex items-center gap-1.5">
              Codebase AI Assistant
              <span className="text-[10px] font-semibold text-cyan-300 px-1.5 py-0.2 rounded bg-cyan-500/20">
                RAG Grounded
              </span>
            </h2>
            <p className="text-[10px] text-slate-400">Context: {activeRepo.name}</p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            onClick={handleClear}
            className="flex items-center gap-1 px-2.5 py-1 text-xs text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors border border-white/5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Chat
          </button>
        )}
      </div>

      {/* Messages Scroll View */}
      <div className="flex-1 overflow-y-auto space-y-4 p-4 rounded-xl bg-slate-950/40 border border-white/5">
        {messages.length === 0 ? (
          <div className="py-8 text-center space-y-4">
            <div className="inline-flex p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Ask Anything About {activeRepo.name}</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                CodeMind AI indexes AST chunks and vector embeddings to answer technical questions with exact source code citations.
              </p>
            </div>

            {/* Quick Prompt Chips */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-xl mx-auto pt-2 text-left">
              {SUGGESTED_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(q)}
                  className="p-2.5 rounded-xl bg-slate-900/60 hover:bg-cyan-500/10 border border-white/10 hover:border-cyan-500/30 text-xs text-slate-300 hover:text-cyan-300 text-left transition-all"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => {
            const isUser = m.role === 'user';
            return (
              <div
                key={m._id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1.5`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed ${
                    isUser
                      ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md'
                      : 'bg-slate-900/80 border border-white/10 text-slate-200 backdrop-blur-md'
                  }`}
                >
                  <p className="whitespace-pre-line">{m.content}</p>

                  {/* Citations Box */}
                  {!isUser && m.citations?.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-white/10 space-y-1.5">
                      <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block">
                        Source Citations:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {m.citations.map((c, i) => (
                          <span
                            key={i}
                            className="font-mono text-[10px] bg-slate-950/80 text-cyan-300 px-2 py-0.5 rounded border border-white/10"
                          >
                            {c.filePath}:{c.startLine}-{c.endLine}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {!isUser && (
                  <button
                    onClick={() => handleCopy(m._id, m.content)}
                    className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-300 px-2 py-0.5 transition-colors"
                  >
                    {copiedId === m._id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copiedId === m._id ? 'Copied' : 'Copy response'}
                  </button>
                )}
              </div>
            );
          })
        )}

        {loading && (
          <div className="flex items-center gap-2 p-3 rounded-2xl bg-slate-900/60 border border-white/10 max-w-[200px]">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
            <span className="text-xs text-slate-400">Retrieving RAG context...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2 p-2 bg-slate-900/80 border border-white/10 rounded-xl backdrop-blur-xl"
      >
        <input
          type="text"
          placeholder={`Ask CodeMind AI about ${activeRepo.name}...`}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          className="flex-1 bg-transparent px-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none"
        />
        <GlassButton type="submit" disabled={!input.trim() || loading} size="sm">
          <Send className="w-3.5 h-3.5" />
          Ask
        </GlassButton>
      </form>
    </div>
  );
}


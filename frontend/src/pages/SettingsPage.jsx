import React from 'react';
import { Settings, Shield, Key, Server, Database, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { GlassCard } from '../components/glass/GlassCard.jsx';
import { GlassButton } from '../components/glass/GlassButton.jsx';
import { GlassInput } from '../components/glass/GlassInput.jsx';

export function SettingsPage() {
  const { user, activeWorkspace } = useAuth();

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-cyan-400" />
          Platform Settings & Environment
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Manage your account profile, workspace configuration, and AI integration credentials.
        </p>
      </div>

      {/* Account Card */}
      <GlassCard className="p-6 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Shield className="w-4 h-4 text-cyan-400" />
          Developer Account
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <GlassInput label="Full Name" value={user?.name || ''} readOnly />
          <GlassInput label="Email Address" value={user?.email || ''} readOnly />
        </div>
      </GlassCard>

      {/* Workspace Config Card */}
      <GlassCard className="p-6 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Server className="w-4 h-4 text-cyan-400" />
          Active Workspace
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <GlassInput label="Workspace Name" value={activeWorkspace?.name || 'Default Workspace'} readOnly />
          <GlassInput label="Workspace ID" value={activeWorkspace?._id || ''} readOnly />
        </div>
      </GlassCard>

      {/* Environment Integrations Checklist */}
      <GlassCard className="p-6 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Key className="w-4 h-4 text-cyan-400" />
          Platform Services & Credentials
        </h3>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-white/10">
            <div>
              <div className="font-bold text-white">Google Gemini API</div>
              <div className="text-slate-400 text-[11px]">AI Code Review, RAG Chat, and Automated Test Generator</div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              Configured in backend/.env
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-white/10">
            <div>
              <div className="font-bold text-white">MongoDB Connection</div>
              <div className="text-slate-400 text-[11px]">Mongoose collections, vector index, and findings database</div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              Active Connection
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-white/10">
            <div>
              <div className="font-bold text-white">BullMQ & Redis Background Workers</div>
              <div className="text-slate-400 text-[11px]">Asynchronous background analysis job dispatching</div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-violet-500/15 text-violet-300 border border-violet-500/30">
              Auto-Fallback Enabled
            </span>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}


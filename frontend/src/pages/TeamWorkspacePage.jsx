import React, { useState, useEffect } from 'react';
import {
  Users2,
  UserPlus,
  Shield,
  Activity,
  Calendar,
  Mail,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { GlassCard } from '../components/glass/GlassCard.jsx';
import { GlassButton } from '../components/glass/GlassButton.jsx';
import { GlassModal } from '../components/glass/GlassModal.jsx';
import { GlassInput } from '../components/glass/GlassInput.jsx';
import { EmptyState } from '../components/glass/EmptyState.jsx';

export function TeamWorkspacePage() {
  const { user, activeWorkspace, workspaces } = useAuth();
  const [members, setMembers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Developer');
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteSuccess, setInviteSuccess] = useState('');

  useEffect(() => {
    async function loadWorkspaceData() {
      if (!activeWorkspace?._id) return;
      try {
        const memRes = await api.get(`/workspaces/${activeWorkspace._id}/members`);
        setMembers(memRes.data.members || []);

        const actRes = await api.get(`/collaboration/workspaces/${activeWorkspace._id}/activity`);
        setActivities(actRes.data.activities || []);
      } catch (err) {
        console.error('Failed to load workspace data:', err);
      }
    }
    loadWorkspaceData();
  }, [activeWorkspace?._id]);

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !activeWorkspace) return;
    setInviteLoading(true);
    setInviteSuccess('');

    try {
      const res = await api.post(`/workspaces/${activeWorkspace._id}/invitations`, {
        email: inviteEmail.trim(),
        role: inviteRole,
      });
      setInviteSuccess(res.data.message || 'Invitation sent successfully!');
      setInviteEmail('');
      // Reload members
      const memRes = await api.get(`/workspaces/${activeWorkspace._id}/members`);
      setMembers(memRes.data.members || []);
    } catch (err) {
      alert(`Invitation failed: ${err.message}`);
    } finally {
      setInviteLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Users2 className="w-6 h-6 text-cyan-400" />
            Team Workspace & Access Control
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Role-Based Access Control (Owner, Admin, Developer, Viewer) and shared engineering audit logs.
          </p>
        </div>
        <GlassButton onClick={() => setInviteModalOpen(true)} size="md">
          <UserPlus className="w-4 h-4 text-cyan-300" />
          Invite Team Member
        </GlassButton>
      </div>

      {/* Workspace Header Details */}
      <GlassCard className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">Current Workspace</span>
            <h2 className="text-xl font-bold text-white mt-0.5">{activeWorkspace?.name || 'Workspace'}</h2>
            <p className="text-xs text-slate-400 mt-1">{activeWorkspace?.description || 'Active shared intelligence workspace.'}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-semibold">
              {members.length} Active Members
            </span>
          </div>
        </div>
      </GlassCard>

      {/* Grid: Members (Left) and Activity Timeline (Right) */}
      <div className="grid grid-cols-12 gap-6">
        {/* Members Column */}
        <div className="col-span-12 lg:col-span-7 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Shield className="w-4 h-4 text-cyan-400" />
            Workspace Members & Roles
          </h3>

          <div className="space-y-2.5">
            {members.map((m) => (
              <GlassCard key={m._id} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold">
                    {m.user?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">{m.user?.name || 'Member'}</h4>
                    <p className="text-[11px] text-slate-400">{m.user?.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase border ${
                      m.role === 'Owner'
                        ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                        : m.role === 'Admin'
                        ? 'bg-violet-500/15 text-violet-300 border-violet-500/30'
                        : m.role === 'Developer'
                        ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                        : 'bg-slate-500/15 text-slate-400 border-slate-500/30'
                    }`}
                  >
                    {m.role}
                  </span>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* Activity Timeline Column */}
        <div className="col-span-12 lg:col-span-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            Activity & Audit Timeline
          </h3>

          {activities.length === 0 ? (
            <GlassCard className="p-8 text-center text-xs text-slate-500">
              No recent team activities recorded.
            </GlassCard>
          ) : (
            <div className="space-y-2.5">
              {activities.slice(0, 10).map((act) => (
                <div
                  key={act._id}
                  className="p-3 rounded-xl bg-slate-900/60 border border-white/10 text-xs space-y-1 backdrop-blur-md"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-white">{act.user?.name || 'User'}</span>
                    <span className="text-slate-500 text-[10px]">
                      {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-400 text-[11px]">{act.action.replace(/_/g, ' ')}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Invite Member Modal */}
      <GlassModal
        isOpen={inviteModalOpen}
        onClose={() => {
          setInviteModalOpen(false);
          setInviteSuccess('');
        }}
        title="Invite Team Member"
      >
        <form onSubmit={handleInvite} className="space-y-4">
          <GlassInput
            label="Colleague Email Address"
            placeholder="colleague@university.edu or dev@company.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            type="email"
            icon={Mail}
            required
          />

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Workspace Role</label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-cyan-500/40"
            >
              <option value="Admin">Admin (Can configure repo and invite)</option>
              <option value="Developer">Developer (Can trigger analysis & resolve issues)</option>
              <option value="Viewer">Viewer (Read-only reports access)</option>
            </select>
          </div>

          {inviteSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{inviteSuccess}</span>
            </div>
          )}

          <div className="pt-2 flex justify-end gap-2">
            <GlassButton
              type="button"
              variant="ghost"
              onClick={() => setInviteModalOpen(false)}
            >
              Cancel
            </GlassButton>
            <GlassButton type="submit" loading={inviteLoading}>
              Send Invitation
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
}


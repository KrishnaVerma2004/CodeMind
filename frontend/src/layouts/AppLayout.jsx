import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  FolderGit2,
  PlusCircle,
  Code2,
  FileSearch,
  ShieldAlert,
  Network,
  Webhook,
  FlaskConical,
  Wand2,
  Package,
  BotMessageSquare,
  Users2,
  GitCompare,
  FileText,
  Settings,
  Search,
  ChevronDown,
  LogOut,
  Bell,
  HelpCircle,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useRepository } from '../context/RepositoryContext.jsx';
import { StatusBadge } from '../components/glass/StatusBadge.jsx';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Repositories', path: '/repositories', icon: FolderGit2 },
  { name: 'New Analysis', path: '/new-analysis', icon: PlusCircle },
  { name: 'Code Explorer', path: '/code-explorer', icon: Code2 },
  { name: 'Code Review', path: '/code-review', icon: FileSearch },
  { name: 'Security Center', path: '/security', icon: ShieldAlert },
  { name: 'Architecture Map', path: '/architecture', icon: Network },
  { name: 'API Intelligence', path: '/api-intelligence', icon: Webhook },
  { name: 'Test Generator', path: '/tests', icon: FlaskConical },
  { name: 'Refactoring Lab', path: '/refactoring', icon: Wand2 },
  { name: 'Dependencies', path: '/dependencies', icon: Package },
  { name: 'AI Assistant', path: '/chat', icon: BotMessageSquare },
  { name: 'Team Workspace', path: '/workspace', icon: Users2 },
  { name: 'Code Evolution', path: '/evolution', icon: GitCompare },
  { name: 'Reports', path: '/reports', icon: FileText },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export function AppLayout() {
  const { user, workspaces, activeWorkspace, switchWorkspace, logout } = useAuth();
  const { repositories, activeRepo, selectRepository, activeAnalysis } = useRepository();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [repoMenuOpen, setRepoMenuOpen] = useState(false);
  const [wsMenuOpen, setWsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-midnight-950 font-['Plus_Jakarta_Sans',sans-serif]">
      {/* LEFT SIDEBAR (Desktop) */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-white/10 bg-midnight-900/60 backdrop-blur-xl z-30 select-none">
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-6 h-16 border-b border-white/10">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/20 text-white font-bold text-lg">
            <Sparkles className="w-5 h-5 text-cyan-200" />
          </div>
          <div>
            <div className="font-extrabold text-sm tracking-wide text-white flex items-center gap-1.5">
              <span>CodeMind</span>
              <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                AI
              </span>
            </div>
            <div className="text-[10px] text-slate-400 font-medium">Software Intelligence</div>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/15 to-blue-500/10 text-cyan-300 border border-cyan-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                  }`
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Workspace Selector Footer */}
        <div className="p-3 border-t border-white/10">
          <div className="relative">
            <button
              onClick={() => setWsMenuOpen(!wsMenuOpen)}
              className="w-full flex items-center justify-between p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-all"
            >
              <div className="truncate">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Workspace</div>
                <div className="text-xs font-semibold text-white truncate">
                  {activeWorkspace?.name || 'Default Workspace'}
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>

            {wsMenuOpen && (
              <div className="absolute bottom-full left-0 w-full mb-1 bg-midnight-900 border border-white/10 rounded-xl shadow-2xl py-1 z-40 backdrop-blur-xl">
                {workspaces.map((ws) => (
                  <button
                    key={ws._id}
                    onClick={() => {
                      switchWorkspace(ws);
                      setWsMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left text-xs text-slate-200 hover:bg-cyan-500/20 hover:text-cyan-300 truncate transition-colors"
                  >
                    {ws.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* TOP NAVIGATION BAR */}
        <header className="h-16 border-b border-white/10 bg-midnight-900/40 backdrop-blur-md px-6 flex items-center justify-between z-20">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Repository Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setRepoMenuOpen(!repoMenuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 transition-colors"
              >
                <FolderGit2 className="w-4 h-4 text-cyan-400" />
                <span className="font-semibold text-white max-w-[140px] truncate">
                  {activeRepo ? activeRepo.name : 'Select Repository'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {repoMenuOpen && (
                <div className="absolute top-full left-0 mt-2 w-64 bg-midnight-900 border border-white/10 rounded-xl shadow-2xl py-1 z-50 backdrop-blur-xl">
                  <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-slate-400 border-b border-white/10">
                    Your Repositories
                  </div>
                  {repositories.length === 0 ? (
                    <div className="px-3 py-3 text-xs text-slate-400 text-center">No repositories yet</div>
                  ) : (
                    repositories.map((repo) => (
                      <button
                        key={repo._id}
                        onClick={() => {
                          selectRepository(repo);
                          setRepoMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs transition-colors ${
                          activeRepo?._id === repo._id
                            ? 'bg-cyan-500/15 text-cyan-300 font-medium'
                            : 'text-slate-300 hover:bg-white/5'
                        }`}
                      >
                        <span className="truncate">{repo.name}</span>
                        <span className="text-[10px] text-slate-500">{repo.source}</span>
                      </button>
                    ))
                  )}
                  <div className="p-2 border-t border-white/10">
                    <button
                      onClick={() => {
                        setRepoMenuOpen(false);
                        navigate('/new-analysis');
                      }}
                      className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 transition-colors"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      Add Repository
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Analysis Progress Pill */}
            {activeAnalysis && (
              <div className="hidden md:flex items-center gap-2">
                <StatusBadge status={activeAnalysis.status} />
                {activeAnalysis.status === 'PROCESSING' && (
                  <span className="text-xs text-cyan-400 font-medium animate-pulse">
                    {activeAnalysis.progressPercent}% - {activeAnalysis.currentStageMessage}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-3">
            {/* User Profile Menu */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white/5 transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-cyan-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold">
                  {user?.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="hidden sm:inline text-xs font-medium text-slate-200">
                  {user?.name || 'Developer'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-midnight-900 border border-white/10 rounded-xl shadow-2xl py-1 z-50 backdrop-blur-xl">
                  <div className="px-3 py-2 border-b border-white/10">
                    <div className="text-xs font-semibold text-white">{user?.name}</div>
                    <div className="text-[11px] text-slate-400 truncate">{user?.email}</div>
                  </div>
                  <NavLink
                    to="/settings"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:bg-white/5 hover:text-white"
                  >
                    <Settings className="w-3.5 h-3.5" /> Settings
                  </NavLink>
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                      navigate('/login');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-left text-xs text-rose-400 hover:bg-rose-500/10"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* MAIN BODY VIEW */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}


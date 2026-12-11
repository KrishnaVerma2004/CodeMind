import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderGit2,
  PlusCircle,
  FileCode,
  Calendar,
  Layers,
  ArrowRight,
  Play,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import api from '../services/api.js';
import { useRepository } from '../context/RepositoryContext.jsx';
import { GlassCard } from '../components/glass/GlassCard.jsx';
import { GlassButton } from '../components/glass/GlassButton.jsx';
import { StatusBadge } from '../components/glass/StatusBadge.jsx';
import { EmptyState } from '../components/glass/EmptyState.jsx';

export function RepositoriesPage() {
  const { repositories, activeRepo, selectRepository, refreshRepositories } = useRepository();
  const navigate = useNavigate();

  const handleTriggerAnalysis = async (repo) => {
    try {
      await api.post(`/analysis/${repo._id}/start`, { branch: repo.selectedBranch });
      refreshRepositories();
    } catch (err) {
      alert(`Failed to start analysis: ${err.message}`);
    }
  };

  const handleDelete = async (repo) => {
    if (window.confirm(`Are you sure you want to delete repository "${repo.name}"?`)) {
      try {
        await api.delete(`/repositories/${repo._id}`);
        refreshRepositories();
      } catch (err) {
        alert(`Failed to delete: ${err.message}`);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Repositories</h1>
          <p className="text-sm text-slate-400 mt-0.5">Manage imported codebases, active branches, and analysis runs.</p>
        </div>
        <GlassButton onClick={() => navigate('/new-analysis')} size="md">
          <PlusCircle className="w-4 h-4 text-cyan-300" />
          Add Repository
        </GlassButton>
      </div>

      {repositories.length === 0 ? (
        <EmptyState
          icon={FolderGit2}
          title="No repositories in workspace"
          description="Import your GitHub repositories or upload a project ZIP to begin code intelligence and architectural visualization."
          action={
            <GlassButton onClick={() => navigate('/new-analysis')}>
              <PlusCircle className="w-4 h-4 text-cyan-300" />
              Import Repository
            </GlassButton>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {repositories.map((repo) => {
            const isSelected = activeRepo?._id === repo._id;
            const lastAnalysis = repo.lastAnalysisId;

            return (
              <GlassCard
                key={repo._id}
                glow={isSelected ? 'cyan' : 'none'}
                className={`p-5 flex flex-col justify-between ${
                  isSelected ? 'border-cyan-500/40 bg-cyan-950/10' : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <FolderGit2 className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                      <h3 className="font-bold text-white text-base truncate max-w-[180px]">{repo.name}</h3>
                    </div>
                    {lastAnalysis && <StatusBadge status={lastAnalysis.status} />}
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2 mb-4">
                    {repo.description || (repo.source === 'github' ? repo.githubUrl : 'Local ZIP upload repository')}
                  </p>

                  {/* Tech Stack Badges */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {(repo.techStack || []).slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white/5 border border-white/10 text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                    {(repo.techStack || []).length > 4 && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white/5 border border-white/10 text-slate-400">
                        +{(repo.techStack || []).length - 4} more
                      </span>
                    )}
                  </div>

                  {/* Metadata rows */}
                  <div className="space-y-1.5 text-xs text-slate-400 border-t border-white/10 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <FileCode className="w-3.5 h-3.5 text-slate-500" /> Source Files
                      </span>
                      <span className="text-slate-200 font-medium">{repo.fileCount}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" /> Last Run
                      </span>
                      <span className="text-slate-200">
                        {repo.lastAnalyzedAt ? new Date(repo.lastAnalyzedAt).toLocaleDateString() : 'Pending'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-4 mt-4">
                  <button
                    onClick={() => handleDelete(repo)}
                    className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                    title="Delete repository"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-2">
                    <GlassButton
                      onClick={() => handleTriggerAnalysis(repo)}
                      variant="ghost"
                      size="sm"
                      title="Run new analysis"
                    >
                      <Play className="w-3.5 h-3.5 text-cyan-400" />
                    </GlassButton>

                    <GlassButton
                      onClick={() => {
                        selectRepository(repo);
                        navigate('/code-explorer');
                      }}
                      size="sm"
                    >
                      Explore
                      <ArrowRight className="w-3.5 h-3.5" />
                    </GlassButton>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}


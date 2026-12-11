import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api.js';
import { useAuth } from './AuthContext.jsx';

const RepositoryContext = createContext(null);

export function RepositoryProvider({ children }) {
  const { activeWorkspace } = useAuth();
  const [repositories, setRepositories] = useState([]);
  const [activeRepo, setActiveRepo] = useState(null);
  const [activeAnalysis, setActiveAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchRepositories = useCallback(async () => {
    if (!activeWorkspace) return;
    try {
      setLoading(true);
      const res = await api.get(`/repositories?workspaceId=${activeWorkspace._id}`);
      const repos = res.data.repositories || [];
      setRepositories(repos);

      const savedRepoId = localStorage.getItem('codemind_active_repo_id');
      const matched = repos.find((r) => r._id === savedRepoId);

      if (matched) {
        setActiveRepo(matched);
      } else if (repos.length > 0 && !activeRepo) {
        setActiveRepo(repos[0]);
        localStorage.setItem('codemind_active_repo_id', repos[0]._id);
      }
    } catch (err) {
      console.error('Failed to fetch repositories:', err);
    } finally {
      setLoading(false);
    }
  }, [activeWorkspace]);

  useEffect(() => {
    fetchRepositories();
  }, [fetchRepositories]);

  // Fetch active analysis for the selected repo
  const fetchAnalysis = useCallback(async () => {
    if (!activeRepo?.lastAnalysisId) {
      setActiveAnalysis(null);
      return;
    }

    try {
      const analysisId = typeof activeRepo.lastAnalysisId === 'string'
        ? activeRepo.lastAnalysisId
        : activeRepo.lastAnalysisId._id;

      const res = await api.get(`/analysis/${analysisId}`);
      setActiveAnalysis(res.data.analysis);
    } catch (err) {
      console.error('Failed to fetch analysis:', err);
    }
  }, [activeRepo]);

  useEffect(() => {
    fetchAnalysis();
  }, [fetchAnalysis]);

  // Poll if analysis is in progress
  useEffect(() => {
    if (!activeAnalysis) return;
    const isRunning = !['COMPLETED', 'FAILED'].includes(activeAnalysis.status);
    if (!isRunning) return;

    const interval = setInterval(async () => {
      try {
        const res = await api.get(`/analysis/${activeAnalysis._id}/status`);
        setActiveAnalysis((prev) => ({ ...prev, ...res.data.analysis }));
        if (['COMPLETED', 'FAILED'].includes(res.data.analysis.status)) {
          clearInterval(interval);
          fetchRepositories();
        }
      } catch (_) {}
    }, 2000);

    return () => clearInterval(interval);
  }, [activeAnalysis?.status, activeAnalysis?._id, fetchRepositories]);

  const selectRepository = (repo) => {
    setActiveRepo(repo);
    if (repo) {
      localStorage.setItem('codemind_active_repo_id', repo._id);
    } else {
      localStorage.removeItem('codemind_active_repo_id');
    }
  };

  return (
    <RepositoryContext.Provider
      value={{
        repositories,
        activeRepo,
        activeAnalysis,
        loading,
        selectRepository,
        refreshRepositories: fetchRepositories,
        refreshAnalysis: fetchAnalysis,
      }}
    >
      {children}
    </RepositoryContext.Provider>
  );
}

export function useRepository() {
  const context = useContext(RepositoryContext);
  if (!context) {
    throw new Error('useRepository must be used within a RepositoryProvider');
  }
  return context;
}


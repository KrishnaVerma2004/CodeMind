import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { AppLayout } from './layouts/AppLayout.jsx';

import { DashboardPage } from './pages/DashboardPage.jsx';
import { RepositoriesPage } from './pages/RepositoriesPage.jsx';
import { NewAnalysisPage } from './pages/NewAnalysisPage.jsx';
import { CodeExplorerPage } from './pages/CodeExplorerPage.jsx';
import { CodeReviewPage } from './pages/CodeReviewPage.jsx';
import { SecurityCenterPage } from './pages/SecurityCenterPage.jsx';
import { ArchitectureMapPage } from './pages/ArchitectureMapPage.jsx';
import { ApiIntelligencePage } from './pages/ApiIntelligencePage.jsx';
import { TestGeneratorPage } from './pages/TestGeneratorPage.jsx';
import { RefactoringLabPage } from './pages/RefactoringLabPage.jsx';
import { DependenciesPage } from './pages/DependenciesPage.jsx';
import { AiAssistantPage } from './pages/AiAssistantPage.jsx';
import { TeamWorkspacePage } from './pages/TeamWorkspacePage.jsx';
import { CodeEvolutionPage } from './pages/CodeEvolutionPage.jsx';
import { ReportsPage } from './pages/ReportsPage.jsx';
import { SettingsPage } from './pages/SettingsPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen w-screen flex items-center justify-center bg-midnight-950 text-cyan-400 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
          <span>Initializing CodeMind Intelligence Platform...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="repositories" element={<RepositoriesPage />} />
        <Route path="new-analysis" element={<NewAnalysisPage />} />
        <Route path="code-explorer" element={<CodeExplorerPage />} />
        <Route path="code-review" element={<CodeReviewPage />} />
        <Route path="security" element={<SecurityCenterPage />} />
        <Route path="architecture" element={<ArchitectureMapPage />} />
        <Route path="api-intelligence" element={<ApiIntelligencePage />} />
        <Route path="tests" element={<TestGeneratorPage />} />
        <Route path="refactoring" element={<RefactoringLabPage />} />
        <Route path="dependencies" element={<DependenciesPage />} />
        <Route path="chat" element={<AiAssistantPage />} />
        <Route path="workspace" element={<TeamWorkspacePage />} />
        <Route path="evolution" element={<CodeEvolutionPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}


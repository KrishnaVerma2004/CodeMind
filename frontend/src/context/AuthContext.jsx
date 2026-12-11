import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspace, setActiveWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('codemind_token');
      if (!token) {
        setLoading(false);
        return;
      }

      const meRes = await api.get('/auth/me');
      setUser(meRes.data.user);

      const wsRes = await api.get('/workspaces');
      setWorkspaces(wsRes.data.workspaces || []);

      const savedWsId = localStorage.getItem('codemind_workspace_id');
      const matched = (wsRes.data.workspaces || []).find((w) => w._id === savedWsId);
      if (matched) {
        setActiveWorkspace(matched);
      } else if (wsRes.data.workspaces && wsRes.data.workspaces.length > 0) {
        setActiveWorkspace(wsRes.data.workspaces[0]);
        localStorage.setItem('codemind_workspace_id', wsRes.data.workspaces[0]._id);
      }
    } catch (err) {
      console.error('Failed to authenticate session:', err);
      localStorage.removeItem('codemind_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('codemind_token', res.data.token);
    setUser(res.data.user);
    await fetchUserData();
    return res.data;
  };

  const register = async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('codemind_token', res.data.token);
    setUser(res.data.user);
    await fetchUserData();
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (_) {}
    localStorage.removeItem('codemind_token');
    localStorage.removeItem('codemind_workspace_id');
    setUser(null);
    setWorkspaces([]);
    setActiveWorkspace(null);
  };

  const switchWorkspace = (workspace) => {
    setActiveWorkspace(workspace);
    localStorage.setItem('codemind_workspace_id', workspace._id);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        workspaces,
        activeWorkspace,
        loading,
        login,
        register,
        logout,
        switchWorkspace,
        refreshUser: fetchUserData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}


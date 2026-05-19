import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Fixture from './pages/Fixture';
import Groups from './pages/Groups';
import Ranking from './pages/Ranking';
import Profile from './pages/Profile';
import AdminPredictions from './pages/AdminPredictions';

export default function App() {
  const [user, setUser] = useState(null);
  const [flags, setFlags] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    Promise.all([
      fetch('/auth/me', { credentials: 'include' }).then(r => r.json()),
      fetch('/api/flags').then(r => r.json()),
    ])
      .then(([authData, flagData]) => {
        if (authData.user) setUser(authData.user);
        if (flagData.flags) setFlags(flagData.flags);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const isAdmin = user?.isAdmin || false;
  const triggerRefresh = useCallback(() => setRefreshKey(k => k + 1), []);

  const handleLogin = () => {
    window.location.href = '/auth/google';
  };

  if (loading) return null;

  return (
    <>
      <Navbar user={user} isAdmin={isAdmin} onLogin={handleLogin} />
      <Routes>
        <Route path="/" element={<Home user={user} onLogin={handleLogin} />} />
        <Route path="/fixture" element={
          <Fixture user={user} isAdmin={isAdmin} refreshKey={refreshKey} flags={flags} />
        } />
        <Route path="/groups" element={<Groups flags={flags} />} />
        <Route path="/ranking" element={<Ranking flags={flags} />} />
        <Route path="/profile" element={<Profile user={user} flags={flags} />} />
        {isAdmin && <Route path="/admin/predictions" element={<AdminPredictions user={user} />} />}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

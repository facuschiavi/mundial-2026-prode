import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';

export default function Navbar({ user, isAdmin, onLogin }) {
  const loc = useLocation();
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('prode-theme');
    if (saved) {
      setDarkMode(saved === 'dark');
      document.body.setAttribute('data-theme', saved === 'dark' ? 'dark' : 'light');
    }
  }, []);

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    const theme = next ? 'dark' : 'light';
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('prode-theme', theme);
  };

  const isActive = (path) => loc.pathname === path ? 'active' : '';

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        <span>🏆</span> Mundial <span className="stars">⭐</span> Prode 🇦🇷
      </Link>
      <div className="navbar-links">
        <Link to="/fixture" className={isActive('/fixture')}>Fixture</Link>
        <Link to="/groups" className={isActive('/groups')}>Tablas</Link>
        <Link to="/ranking" className={isActive('/ranking')}>Ranking</Link>
        {user && <Link to="/profile" className={isActive('/profile')}>Mi Perfil</Link>}
        {isAdmin && <Link to="/admin/predictions" className={isActive('/admin/predictions')}>📋 Apuestas</Link>}
      </div>
      <button className="theme-toggle" onClick={toggleTheme} title={darkMode ? 'Modo claro' : 'Modo oscuro'}
        style={{
          background: 'none', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8,
          color: 'var(--blanco)', cursor: 'pointer', padding: '0.35rem 0.6rem',
          fontSize: '1rem', marginRight: '0.5rem',
        }}>
        {darkMode ? '☀️' : '🌙'}
      </button>
      <div className="navbar-user">
        {user ? (
          <>
            {user.avatar_url && <img src={user.avatar_url} alt="" referrerPolicy="no-referrer" />}
            <span className="user-name">{user.name}</span>
            <a href="/auth/logout" className="btn btn-outline btn-sm">Salir</a>
          </>
        ) : (
          <button className="btn btn-primary btn-sm" onClick={onLogin}>
            Iniciar sesión con Google
          </button>
        )}
      </div>
    </nav>
  );
}

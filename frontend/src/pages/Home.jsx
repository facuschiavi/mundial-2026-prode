import { Link } from 'react-router-dom';

export default function Home({ user, onLogin }) {
  return (
    <>
      <div className="birthday-banner">
        🎂 ¡Feliz cumpleaños Milo! 🇦🇷
      </div>
      <div className="page hero-section">
        <img src="/prode-trophy.png" alt="Mundial 2026" className="hero-trophy-img" />
        <div className="hero-team">🇦🇷</div>
        <h1>
          Mundial <span className="year">2026</span>
        </h1>
        <p className="hero-subtitle">
          Pronosticá los resultados, competí con los pibes
          <br />y demostrá quién sabe más de fútbol ⚽
        </p>

        {!user ? (
          <button className="btn btn-google" onClick={onLogin}
            style={{ fontSize: '1rem', padding: '0.75rem 2rem', marginTop: '1rem' }}>
            <img src="https://www.google.com/favicon.ico" alt="G" style={{ width: 18, height: 18 }} />
            Ingresá con Google
          </button>
        ) : (
          <Link to="/fixture" className="btn btn-primary" 
            style={{ fontSize: '1rem', padding: '0.75rem 2rem', marginTop: '1rem' }}>
            ⚽ Ir al Fixture
          </Link>
        )}

        <div className="hero-banner-img">
          <img src="/prode-banner.jpg" alt="Milo" className="banner-image" />
        </div>

        <div className="features">
          <div className="feature-card">
            <div className="icon">🔮</div>
            <h3>Pronosticá</h3>
            <p>Cargá tus resultados antes de cada partido</p>
          </div>
          <div className="feature-card">
            <div className="icon">⚽</div>
            <h3>Seguilo</h3>
            <p>Fixture completo y tabla de posiciones</p>
          </div>
          <div className="feature-card">
            <div className="icon">🏅</div>
            <h3>Ganá</h3>
            <p>Sumá puntos y subí en el ranking</p>
          </div>
        </div>

        {/* Sección de reglas */}
        <div className="rules-section" style={{
          marginTop: '2rem',
          padding: '1.5rem',
          background: 'rgba(10,43,94,0.4)',
          borderRadius: 16,
          border: '1px solid rgba(255,255,255,0.08)',
          maxWidth: 500,
          marginLeft: 'auto',
          marginRight: 'auto',
          textAlign: 'left'
        }}>
          <h3 style={{ color: 'var(--oro)', marginBottom: '1rem', fontSize: '1.1rem' }}>
            📋 Reglas del Prode
          </h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, color: '#ccc', lineHeight: 1.8, fontSize: '0.9rem' }}>
            <li>⚽ <strong>Puntaje:</strong> 3 pts por resultado exacto, 1 pt por ganador/empate correcto</li>
            <li>🔮 <strong>Pronosticá</strong> antes de que empiece cada partido</li>
            <li>🏆 <strong>Fase de grupos:</strong> 72 partidos (12 grupos de 4)</li>
            <li>🗑️ <strong>Eliminatoria:</strong> 32 partidos (R32 → R16 → QF → SF → 3° → Final)</li>
            <li>📊 <strong>Ranking:</strong> actualizado en vivo con los resultados cargados</li>
            <li>👑 <strong>Ganador:</strong> el que más puntos sume al final del torneo</li>
          </ul>
        </div>
      </div>
    </>
  );
}

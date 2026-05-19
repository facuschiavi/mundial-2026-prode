import { useState, useEffect } from 'react';

function formatDate(utcStr) {
  const d = new Date(utcStr);
  return d.toLocaleDateString('es-AR', {
    day: 'numeric', month: 'short',
    hour: '2-digit', minute: '2-digit', timeZone: 'America/Argentina/Buenos_Aires',
  });
}

function getFlag(team, flags) {
  return flags?.[team] || '🏳️';
}

export default function Profile({ user, flags }) {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetch('/api/predictions/mine', { credentials: 'include' })
      .then(r => r.json())
      .then(data => {
        if (data.predictions) setPredictions(data.predictions);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) return <div className="page"><div className="empty">Iniciá sesión para ver tu perfil</div></div>;

  const totalPoints = predictions.reduce((s, p) => s + (p.points_earned || 0), 0);
  const correctExact = predictions.filter(p => p.points_earned === 3).length;
  const correctWinner = predictions.filter(p => p.points_earned === 1).length;

  if (loading) return <div className="page"><div className="loading">Cargando perfil...</div></div>;

  return (
    <div className="page">
      <div className="profile-header">
        {user.avatar_url && <img src={user.avatar_url} alt="" referrerPolicy="no-referrer" />}
        <div>
          <h2 style={{ color: 'var(--blanco)' }}>{user.name}</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>{user.email}</p>
          {user.isAdmin && <span style={{
            background: 'var(--celeste)', color: 'var(--azul-oscuro)', padding: '0.15rem 0.5rem',
            borderRadius: 4, fontSize: '0.75rem', fontWeight: 700
          }}>👑 ADMIN</span>}
        </div>
      </div>

      <div className="profile-stats" style={{ marginBottom: '2rem' }}>
        <div className="stat">
          <div className="stat-value">{totalPoints}</div>
          <div className="stat-label">Puntos totales</div>
        </div>
        <div className="stat">
          <div className="stat-value">{correctExact}</div>
          <div className="stat-label">✅ Exactos (3pts)</div>
        </div>
        <div className="stat">
          <div className="stat-value">{correctWinner}</div>
          <div className="stat-label">🎯 Ganadores (1pt)</div>
        </div>
        <div className="stat">
          <div className="stat-value">{predictions.length}</div>
          <div className="stat-label">Pronósticos</div>
        </div>
      </div>

      <h3 style={{ marginBottom: '1rem', color: 'var(--celeste)' }}>📋 Mis Pronósticos</h3>

      {predictions.length === 0 ? (
        <div className="empty">Todavía no hiciste ningún pronóstico</div>
      ) : (
        predictions.map(p => (
          <div key={p.id} className="match-card" style={{
            borderLeftColor: p.points_earned === 3 ? 'var(--verde)' :
              p.points_earned === 1 ? 'var(--oro)' : 'rgba(255,255,255,0.2)',
          }}>
            <div className="match-header">
              <span>📅 {formatDate(p.match_date)}</span>
              <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)' }}>
                {p.phase === 'group' ? `Grupo ${p.group_name}` : phaseLabel(p.phase)}
              </span>
            </div>
            <div className="match-teams">
              <span>{getFlag(p.home_team, flags)} {p.home_team}</span>
              {p.status === 'finished' ? (
                <>
                  <span className="score" style={{
                    color: p.points_earned === 3 ? 'var(--verde)' : p.points_earned === 1 ? 'var(--oro)' : 'rgba(255,255,255,0.3)',
                    fontSize: '1.2rem'
                  }}>{p.predicted_home}</span>
                  <span className="vs" style={{fontSize: '1rem', fontWeight: 700}}>{p.home_score}</span>
                  <span className="vs" style={{fontSize: '1rem', fontWeight: 700}}>-</span>
                  <span className="vs" style={{fontSize: '1rem', fontWeight: 700}}>{p.away_score}</span>
                  <span className="score" style={{
                    color: p.points_earned === 3 ? 'var(--verde)' : p.points_earned === 1 ? 'var(--oro)' : 'rgba(255,255,255,0.3)',
                    fontSize: '1.2rem'
                  }}>{p.predicted_away}</span>
                </>
              ) : (
                <>
                  <span className="score" style={{color:'var(--celeste)', fontSize:'1.2rem'}}>{p.predicted_home}</span>
                  <span className="vs">vs</span>
                  <span className="score" style={{color:'var(--celeste)', fontSize:'1.2rem'}}>{p.predicted_away}</span>
                </>
              )}
              <span>{p.away_team} {getFlag(p.away_team, flags)}</span>
            </div>
            {p.status === 'finished' && (
              <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '1rem',
                color: p.points_earned === 3 ? 'var(--verde)' : p.points_earned === 1 ? 'var(--oro)' : 'rgba(255,255,255,0.3)' }}>
                {p.points_earned === 3 ? '✅ ¡Exacto! +3 pts' : p.points_earned === 1 ? '🎯 Ganador acertado +1 pt' : '❌ 0 pts'}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

function phaseLabel(phase) {
  const labels = {
    round_of_32: 'R32', round_of_16: 'Octavos', quarterfinal: 'Cuartos',
    semifinal: 'Semis', third_place: '3er', final: 'Final',
  };
  return labels[phase] || phase;
}

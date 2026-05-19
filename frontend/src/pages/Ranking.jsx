import { useState, useEffect } from 'react';

export default function Ranking() {
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/users/ranking', { credentials: 'include' })
      .then(r => r.json())
      .then(data => {
        if (data.ranking) setRanking(data.ranking);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Auto-refresh every 30s
  useEffect(() => {
    const iv = setInterval(() => {
      fetch('/api/users/ranking', { credentials: 'include' })
        .then(r => r.json())
        .then(data => {
          if (data.ranking) setRanking(data.ranking);
        })
        .catch(() => {});
    }, 30000);
    return () => clearInterval(iv);
  }, []);

  if (loading) return <div className="loading">Cargando ranking...</div>;

  return (
    <div className="page">
      <h2 className="page-title">🏅 Ranking de <span className="highlight">Pronósticos</span> 🇦🇷</h2>

      {ranking.length === 0 ? (
        <div className="empty">Aún no hay participantes en el ranking. ¡Hacé tu primer pronóstico!</div>
      ) : (
        <table className="ranking-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Usuario</th>
              <th>Puntos</th>
              <th>Pronósticos</th>
              <th>Promedio</th>
            </tr>
          </thead>
          <tbody>
            {ranking.map((u, i) => (
              <tr key={u.id}>
                <td className={`rank ${i === 0 ? 'rank-1' : i === 1 ? 'rank-2' : i === 2 ? 'rank-3' : ''}`}>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                </td>
                <td>
                  <div className="user-info">
                    {u.avatar_url && <img src={u.avatar_url} alt="" referrerPolicy="no-referrer" />}
                    <span>{u.name}</span>
                  </div>
                </td>
                <td className="points">{u.total_points} pts</td>
                <td style={{ color: 'rgba(255,255,255,0.5)' }}>{u.matches_predicted}</td>
                <td style={{ color: 'rgba(255,255,255,0.5)' }}>
                  {u.matches_predicted > 0 ? (u.total_points / u.matches_predicted).toFixed(1) : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

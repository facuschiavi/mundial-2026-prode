import { useState, useEffect } from 'react';

export default function AdminPredictions({ user }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedUser, setExpandedUser] = useState(null);

  useEffect(() => {
    fetch('/api/admin/predictions', { credentials: 'include' })
      .then(r => r.json())
      .then(d => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Cargando apuestas...</div>;
  if (!data || !data.users) return <div className="empty page">No hay apuestas aún</div>;

  return (
    <div className="page">
      <h2 className="page-title">👑 Panel Admin — <span className="highlight">Apuestas</span></h2>
      <p style={{ textAlign: 'center', color: '#888', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
        {data.users.length} usuario{data.users.length !== 1 ? 's' : ''} han hecho apuestas
      </p>

      {data.users.map(u => (
        <div key={u.email} style={{
          marginBottom: '1rem',
          borderRadius: 12,
          border: '1px solid rgba(255,255,255,0.08)',
          overflow: 'hidden',
        }}>
          <div
            onClick={() => setExpandedUser(expandedUser === u.email ? null : u.email)}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '0.75rem 1rem',
              background: 'rgba(255,255,255,0.03)',
              cursor: 'pointer',
              transition: 'background 0.2s',
            }}
          >
            <div>
              <strong style={{ color: '#fff' }}>{u.name}</strong>
              <span style={{ color: '#666', marginLeft: '0.5rem', fontSize: '0.8rem' }}>{u.email}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ color: 'var(--oro)', fontWeight: 700 }}>
                {u.totalPts} pts
              </span>
              <span style={{ color: '#888', fontSize: '0.8rem' }}>
                {u.predictions.length} apuestas
              </span>
              <span style={{ color: expandedUser === u.email ? 'var(--oro)' : '#555' }}>
                {expandedUser === u.email ? '▲' : '▼'}
              </span>
            </div>
          </div>

          {expandedUser === u.email && (
            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '0.8rem',
              }}>
                <thead>
                  <tr style={{ background: 'rgba(0,0,0,0.2)', color: '#888' }}>
                    <th style={thStyle}>Partido</th>
                    <th style={thStyle}>Fase</th>
                    <th style={thStyle}>Pronóstico</th>
                    <th style={thStyle}>Resultado</th>
                    <th style={thStyle}>Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {u.predictions.map(p => (
                    <tr key={p.match_id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={tdStyle}>{p.home_team} vs {p.away_team}</td>
                      <td style={tdStyle}>{phaseLabel(p.phase)}{p.group_name ? ` (${p.group_name})` : ''}</td>
                      <td style={{ ...tdStyle, color: '#fff' }}>{p.predicted}</td>
                      <td style={{ ...tdStyle, color: p.actual ? '#fff' : '#666' }}>
                        {p.actual || '—'}
                      </td>
                      <td style={{ ...tdStyle, color: p.points > 0 ? 'var(--oro)' : '#555', fontWeight: p.points > 0 ? 700 : 400 }}>
                        {p.points}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

const thStyle = {
  padding: '0.5rem 0.75rem',
  textAlign: 'left',
  fontWeight: 600,
  fontSize: '0.75rem',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
};

const tdStyle = {
  padding: '0.4rem 0.75rem',
  whiteSpace: 'nowrap',
};

function phaseLabel(p) {
  const labels = {
    group: 'Grupos',
    round_of_32: 'R32',
    round_of_16: 'Octavos',
    quarterfinal: 'Cuartos',
    semifinal: 'Semis',
    third_place: '3°',
    final: 'Final',
  };
  return labels[p] || p;
}

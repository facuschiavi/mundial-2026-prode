import { useState, useEffect } from 'react';
import GroupTable from '../components/GroupTable';

const GROUPS = ['A','B','C','D','E','F','G','H','I','J','K','L'];

export default function Groups({ flags }) {
  const [standings, setStandings] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeGroup, setActiveGroup] = useState('A');

  useEffect(() => {
    fetch('/api/groups/standings', { credentials: 'include' })
      .then(r => r.json())
      .then(data => {
        if (data.standings) setStandings(data.standings);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Auto-refresh every 30s
  useEffect(() => {
    const iv = setInterval(() => {
      fetch('/api/groups/standings', { credentials: 'include' })
        .then(r => r.json())
        .then(data => {
          if (data.standings) setStandings(data.standings);
        })
        .catch(() => {});
    }, 30000);
    return () => clearInterval(iv);
  }, []);

  if (loading) return <div className="loading">Cargando tablas...</div>;

  return (
    <div className="page">
      <h2 className="page-title">📊 Tabla de <span className="highlight">Posiciones</span> 🇦🇷</h2>

      <div className="sub-tabs">
        {GROUPS.map(g => (
          <div key={g} className={`sub-tab ${activeGroup === g ? 'active' : ''}`}
            onClick={() => setActiveGroup(g)}>
            Grupo {g}
          </div>
        ))}
      </div>

      <GroupTable group={activeGroup} teams={standings[activeGroup]} flags={flags} />

      <p style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--gray-400)' }}>
        Criterios de desempate: Puntos &gt; Diferencia de gol &gt; Goles a favor
      </p>
    </div>
  );
}

import { useState, useEffect } from 'react';
import MatchCard from '../components/MatchCard';

const PHASES = [
  { key: 'group', label: 'Grupos' },
  { key: 'days', label: '📅 Por Día' },
  { key: 'round_of_32', label: 'Ronda de 32' },
  { key: 'round_of_16', label: 'Octavos' },
  { key: 'quarterfinal', label: 'Cuartos' },
  { key: 'semifinal', label: 'Semis' },
  { key: 'third_place', label: '3er Puesto' },
  { key: 'final', label: 'Final' },
];

const GROUPS = ['A','B','C','D','E','F','G','H','I','J','K','L'];

function formatDateLocal(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Argentina/Buenos_Aires' });
}

function dayKey(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-CA', { timeZone: 'UTC' }); // YYYY-MM-DD en UTC
}

export default function Fixture({ user, isAdmin, refreshKey }) {
  const [matches, setMatches] = useState([]);
  const [flags, setFlags] = useState({});
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState('group');
  const [group, setGroup] = useState('A');
  const [selectedDay, setSelectedDay] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    Promise.all([
      fetch('/api/matches', { credentials: 'include' }).then(r => r.json()),
      fetch('/api/flags').then(r => r.json()),
    ])
      .then(([matchData, flagData]) => {
        if (matchData.matches) setMatches(matchData.matches);
        else setError('Error al cargar partidos');
        if (flagData.flags) setFlags(flagData.flags);
      })
      .catch(() => setError('Error de conexión'))
      .finally(() => setLoading(false));
  }, [refreshKey]);

  // Agrupar por día
  const dayGroups = {};
  matches.forEach(m => {
    const dk = dayKey(m.match_date);
    if (!dayGroups[dk]) dayGroups[dk] = [];
    dayGroups[dk].push(m);
  });
  const dayList = Object.keys(dayGroups).sort();
  if (!selectedDay && dayList.length > 0 && phase === 'days') setSelectedDay(dayList[0]);

  const filteredMatches = matches.filter(m => {
    if (phase === 'days') return dayKey(m.match_date) === selectedDay;
    if (phase === 'group') return m.phase === 'group' && m.group_name === group;
    return m.phase === phase && !m.group_name;
  });

  if (loading) return <div className="loading">Cargando fixture...</div>;
  if (error) return <div className="error-msg page">{error}</div>;

  return (
    <div className="page">
      <h2 className="page-title">⚽ Fixture <span className="highlight">Mundial 2026</span> 🇦🇷</h2>

      <div className="tabs" style={{ flexWrap: 'wrap' }}>
        {PHASES.map(p => (
          <div key={p.key} className={`tab ${phase === p.key ? 'active' : ''}`}
            onClick={() => { setPhase(p.key); setGroup('A'); }}>
            {p.label}
          </div>
        ))}
      </div>

      {phase === 'group' && (
        <div className="sub-tabs">
          {GROUPS.map(g => (
            <div key={g} className={`sub-tab ${group === g ? 'active' : ''}`}
              onClick={() => setGroup(g)}>
              Grupo {g}
            </div>
          ))}
        </div>
      )}

      {phase === 'days' && (
        <div className="sub-tabs day-tabs" style={{ flexWrap: 'wrap', gap: '0.25rem' }}>
          {dayList.map(dk => {
            const parts = dk.split('-');
            const label = `${parseInt(parts[2])}/${parseInt(parts[1])}`;
            const count = dayGroups[dk].length;
            return (
              <div key={dk} className={`sub-tab ${selectedDay === dk ? 'active' : ''}`}
                onClick={() => setSelectedDay(dk)} style={{ fontSize: '0.8rem', padding: '0.35rem 0.5rem' }}>
                {label} <span style={{ opacity: 0.5 }}>({count})</span>
              </div>
            );
          })}
        </div>
      )}

      {phase === 'days' && selectedDay && (
        <p style={{ textAlign: 'center', color: '#aaa', marginBottom: '1rem', fontSize: '0.9rem' }}>
          📅 {formatDateLocal(dayGroups[selectedDay][0].match_date)}
        </p>
      )}

      {filteredMatches.length === 0 ? (
        <div className="empty">No hay partidos en esta fecha</div>
      ) : (
        filteredMatches.map(m => (
          <MatchCard key={m.id} match={m} user={user} isAdmin={isAdmin} flags={flags} />
        ))
      )}
    </div>
  );
}

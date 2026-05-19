import { useState } from 'react';

function formatDate(utcStr) {
  const d = new Date(utcStr);
  return d.toLocaleDateString('es-AR', {
    weekday: 'short', day: 'numeric', month: 'short',
    hour: '2-digit', minute: '2-digit', timeZone: 'America/Argentina/Buenos_Aires',
  });
}

function getFlag(team, flags) {
  return flags?.[team] || '🏳️';
}

export default function MatchCard({ match, user, isAdmin, onPrediction, onResult, flags }) {
  const [homeScore, setHomeScore] = useState(match.predicted_home ?? '');
  const [awayScore, setAwayScore] = useState(match.predicted_away ?? '');
  const [resultHome, setResultHome] = useState('');
  const [resultAway, setResultAway] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedOk, setSavedOk] = useState('');

  const matchDate = new Date(match.match_date);
  const now = new Date();
  const isStarted = matchDate <= now;
  const canPredict = !isStarted && user;
  const canAdmin = user && isAdmin && (match.status === 'scheduled' || match.status === 'live');

  const handlePrediction = async () => {
    if (homeScore === '' || awayScore === '') return;
    setSaving(true); setError(''); setSavedOk('');
    try {
      const res = await fetch('/api/predictions', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ match_id: match.id, predicted_home: Number(homeScore), predicted_away: Number(awayScore) }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setSavedOk('✅ Pronóstico guardado');
      setTimeout(() => setSavedOk(''), 3000);
      if (onPrediction) onPrediction(match.id, Number(homeScore), Number(awayScore));
    } catch { setError('Error de conexión'); }
    finally { setSaving(false); }
  };

  const handleResult = async () => {
    if (resultHome === '' || resultAway === '') return;
    setSaving(true); setError(''); setSavedOk('');
    try {
      const res = await fetch(`/api/matches/${match.id}/result`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ home_score: Number(resultHome), away_score: Number(resultAway) }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setSavedOk(`✅ Resultado ${resultHome}-${resultAway} cargado — ${data.predictions_calculated || 0} pronósticos calculados`);
      setTimeout(() => setSavedOk(''), 4000);
      if (onResult) onResult(match.id, Number(resultHome), Number(resultAway));
    } catch { setError('Error de conexión'); }
    finally { setSaving(false); }
  };

  const statusClass = match.status === 'finished' ? 'finished' : match.status === 'live' ? 'live' : '';

  return (
    <div className={`match-card ${statusClass}`}>
      <div className="match-header">
        <span>📅 {formatDate(match.match_date)}</span>
        <span>
          {match.phase !== 'group' && match.group_name ? '' : match.group_name || ''}
          {match.phase === 'group' ? ' Fase de Grupos' : ` ${phaseLabel(match.phase)}`}
          {match.status === 'finished' ? ' ✅' : match.status === 'live' ? ' 🔴 EN VIVO' : ' ⏳'}
        </span>
      </div>

      {/* Teams & Result */}
      <div className="match-teams">
        <span>{getFlag(match.home_team, flags)} {match.home_team}</span>
        {match.status === 'finished' ? (
          <>
            <span className="score">{match.home_score}</span>
            <span className="vs">-</span>
            <span className="score">{match.away_score}</span>
          </>
        ) : (
          <>
            <span className="vs" style={{minWidth: 36, textAlign: 'center'}}>-</span>
            <span className="vs">vs</span>
            <span className="vs" style={{minWidth: 36, textAlign: 'center'}}>-</span>
          </>
        )}
        <span>{match.away_team} {getFlag(match.away_team, flags)}</span>
      </div>

      {/* User's prediction display */}
      {match.predicted_home !== null && match.predicted_home !== undefined && (
        <div className="match-prediction">
          <div className="my-prediction">
            🔮 Tu pronóstico: {getFlag(match.home_team, flags)} {match.predicted_home} - {match.predicted_away} {getFlag(match.away_team, flags)}
            {match.points_earned !== null && match.points_earned !== undefined && (
              <span style={{ marginLeft: '0.5rem', fontWeight: 700,
                color: match.points_earned === 3 ? 'var(--verde)' : match.points_earned === 1 ? 'var(--oro)' : 'var(--rojo)' }}>
                ({match.points_earned > 0 ? `+${match.points_earned} pts` : '0 pts'})
              </span>
            )}
          </div>
        </div>
      )}

      {/* Prediction input — only for users when match hasn't started */}
      {canPredict && (
        <div className="match-prediction">
          <div className="prediction-status">🔮 Tu pronóstico:</div>
          <div className="prediction-inputs">
            <span>{getFlag(match.home_team, flags)}</span>
            <input type="number" min="0" max="20" value={homeScore}
              onChange={e => setHomeScore(e.target.value)} placeholder="0" />
            <span>-</span>
            <input type="number" min="0" max="20" value={awayScore}
              onChange={e => setAwayScore(e.target.value)} placeholder="0" />
            <span>{getFlag(match.away_team, flags)}</span>
            <button className="btn btn-primary btn-sm" onClick={handlePrediction} disabled={saving}>
              {saving ? 'Guardando...' : (match.predicted_home !== null ? 'Actualizar' : 'Pronosticar')}
            </button>
          </div>
          {savedOk && <div className="success-msg" style={{marginTop:'0.4rem'}}>{savedOk}</div>}
          {error && <div className="error-msg">{error}</div>}
        </div>
      )}

      {/* Predictions prompt for non-logged-in */}
      {!user && !isStarted && match.status !== 'finished' && (
        <div className="match-prediction">
          <div className="my-prediction" style={{ color: 'var(--oro)' }}>
            🔒 Iniciá sesión para pronosticar este partido
          </div>
        </div>
      )}

      {/* Match already started — no more predictions */}
      {user && isStarted && match.status !== 'finished' && match.predicted_home === null && (
        <div className="match-prediction">
          <div className="my-prediction" style={{ color: 'rgba(255,255,255,0.3)' }}>
            ⏰ El partido ya comenzó — no se puede pronosticar
          </div>
        </div>
      )}

      {/* Admin: load result */}
      {canAdmin && (
        <div className="match-admin">
          <span style={{fontSize:'0.8rem', color:'var(--celeste)', fontWeight:600}}>👑 Admin — Cargar resultado:</span>
          <span>{getFlag(match.home_team, flags)}</span>
          <input type="number" min="0" max="30" value={resultHome}
            onChange={e => setResultHome(e.target.value)} placeholder="Local" />
          <span>-</span>
          <input type="number" min="0" max="30" value={resultAway}
            onChange={e => setResultAway(e.target.value)} placeholder="Visitante" />
          <span>{getFlag(match.away_team, flags)}</span>
          <button className="btn btn-primary btn-sm" onClick={handleResult} disabled={saving}>
            {saving ? 'Guardando...' : '✅ Cargar'}
          </button>
          {savedOk && <div className="success-msg" style={{marginTop:'0.4rem'}}>{savedOk}</div>}
          {error && <div className="error-msg">{error}</div>}
        </div>
      )}

      {/* Admin: hint when not logged in as admin */}
      {!user && match.status !== 'finished' && (
        <div className="match-admin" style={{justifyContent:'center', opacity:0.5}}>
          <span style={{fontSize:'0.75rem', color:'var(--celeste)'}}>👑 El admin puede cargar resultados aquí</span>
        </div>
      )}
    </div>
  );
}

function phaseLabel(phase) {
  const labels = {
    round_of_32: 'Ronda de 32',
    round_of_16: 'Octavos de Final',
    quarterfinal: 'Cuartos de Final',
    semifinal: 'Semifinal',
    third_place: 'Tercer Puesto',
    final: 'Final',
  };
  return labels[phase] || phase;
}

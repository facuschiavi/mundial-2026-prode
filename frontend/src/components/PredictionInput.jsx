import { useState } from 'react';

export default function PredictionInput({ matchId, initialHome, initialAway, onSave }) {
  const [home, setHome] = useState(initialHome ?? '');
  const [away, setAway] = useState(initialAway ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (home === '' || away === '') return;
    setSaving(true); setError('');
    try {
      const res = await fetch('/api/predictions', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ match_id: matchId, predicted_home: Number(home), predicted_away: Number(away) }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      if (onSave) onSave(matchId, Number(home), Number(away));
    } catch { setError('Error de conexión'); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
      <input type="number" min="0" max="20" value={home}
        onChange={e => setHome(e.target.value)} placeholder="0"
        style={{ width: 50, padding: '0.3rem', textAlign: 'center', background: 'rgba(255,255,255,0.1)',
          border: '1px solid var(--gray-500)', borderRadius: 6, color: 'var(--white)', fontSize: '0.9rem' }} />
      <span>-</span>
      <input type="number" min="0" max="20" value={away}
        onChange={e => setAway(e.target.value)} placeholder="0"
        style={{ width: 50, padding: '0.3rem', textAlign: 'center', background: 'rgba(255,255,255,0.1)',
          border: '1px solid var(--gray-500)', borderRadius: 6, color: 'var(--white)', fontSize: '0.9rem' }} />
      <button className="btn btn-primary btn-sm" onClick={handleSubmit} disabled={saving}>
        {saving ? '...' : 'OK'}
      </button>
      {error && <span style={{ color: 'var(--red)', fontSize: '0.75rem' }}>{error}</span>}
    </div>
  );
}

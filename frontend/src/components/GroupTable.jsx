export default function GroupTable({ group, teams, flags }) {
  if (!teams || teams.length === 0) {
    return (
      <div className="group-table-wrap">
        <h3>Grupo {group}</h3>
        <div className="empty">Sin resultados aún</div>
      </div>
    );
  }

  function getFlag(team) {
    return flags?.[team] || '🏳️';
  }

  return (
    <div className="group-table-wrap">
      <h3>🇦🇷 Grupo {group}</h3>
      <table className="group-table">
        <thead>
          <tr>
            <th>#</th>
            <th className="team-name">Equipo</th>
            <th>PJ</th>
            <th>G</th>
            <th>E</th>
            <th>P</th>
            <th>GF</th>
            <th>GC</th>
            <th>DIF</th>
            <th>Pts</th>
          </tr>
        </thead>
        <tbody>
          {teams.map((t, i) => (
            <tr key={t.team}>
              <td className="pos">{i + 1}</td>
              <td className="team-name">{getFlag(t.team)} {t.team}</td>
              <td>{t.pj}</td>
              <td>{t.g}</td>
              <td>{t.e}</td>
              <td>{t.p}</td>
              <td>{t.gf}</td>
              <td>{t.gc}</td>
              <td>{t.dif > 0 ? `+${t.dif}` : t.dif}</td>
              <td style={{ fontWeight: 700, color: 'var(--celeste)' }}>{t.pts}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

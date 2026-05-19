const db = require('../db');

// ============================================================
// SEED DATA: Mundial 2026 — 104 matches (72 GS + 32 KO)
// Equipos reales del sorteo del 5 Dic 2025
// Schema: id, phase, group_name, home_team, away_team, match_date, 
//         home_score, away_score, status, next_match_id, next_slot
// ============================================================

const groups = ['A','B','C','D','E','F','G','H','I','J','K','L'];

const groupTeams = {
  A: ['Mexico', 'South Africa', 'South Korea', 'Czech Republic'],
  B: ['Canada', 'Bosnia and Herzegovina', 'Qatar', 'Switzerland'],
  C: ['Brazil', 'Morocco', 'Haiti', 'Scotland'],
  D: ['United States', 'Paraguay', 'Australia', 'Turkey'],
  E: ['Germany', 'Curacao', 'Ivory Coast', 'Ecuador'],
  F: ['Netherlands', 'Japan', 'Sweden', 'Tunisia'],
  G: ['Belgium', 'Egypt', 'Iran', 'New Zealand'],
  H: ['Spain', 'Cape Verde', 'Saudi Arabia', 'Uruguay'],
  I: ['France', 'Senegal', 'Iraq', 'Norway'],
  J: ['Argentina', 'Algeria', 'Austria', 'Jordan'],
  K: ['Portugal', 'DR Congo', 'Uzbekistan', 'Colombia'],
  L: ['England', 'Croatia', 'Ghana', 'Panama'],
};

function seedMatches() {
  const existing = db.prepare('SELECT COUNT(*) as count FROM matches').get();
  if (existing.count > 0) {
    console.log(`Ya hay ${existing.count} partidos en la DB. Seeding saltado.`);
    return;
  }

  const insert = db.prepare(`INSERT INTO matches (home_team, away_team, match_date, phase, group_name, status) VALUES (?,?,?,?,?,?)`);
  const insertFull = db.prepare(`INSERT INTO matches (home_team, away_team, match_date, phase, group_name, status, next_match_id, next_slot) VALUES (?,?,?,?,?,?,?,?)`);

  // ---- FASE DE GRUPOS (72 partidos) ----
  // MD1: 1v2, 3v4 ; MD2: 1v3, 2v4 ; MD3: 1v4, 2v3
  const groupDates = [
    { start: 11, md2: 16, md3: 22 }, // A
    { start: 11, md2: 16, md3: 22 }, // B
    { start: 12, md2: 17, md3: 23 }, // C
    { start: 12, md2: 17, md3: 23 }, // D
    { start: 13, md2: 18, md3: 24 }, // E
    { start: 13, md2: 18, md3: 24 }, // F
    { start: 14, md2: 19, md3: 24 }, // G
    { start: 14, md2: 19, md3: 25 }, // H
    { start: 15, md2: 20, md3: 25 }, // I
    { start: 15, md2: 20, md3: 26 }, // J
    { start: 16, md2: 21, md3: 26 }, // K
    { start: 16, md2: 21, md3: 27 }, // L
  ];

  for (let gi = 0; gi < 12; gi++) {
    const g = groups[gi];
    const t = groupTeams[g];
    const dates = groupDates[gi];

    // MD1: 1v2 (18:00 UTC), 3v4 (21:00 UTC)
    insert.run(t[0], t[1], `2026-06-${String(dates.start).padStart(2,'0')}T18:00:00Z`, 'group', g, 'scheduled');
    insert.run(t[2], t[3], `2026-06-${String(dates.start).padStart(2,'0')}T21:00:00Z`, 'group', g, 'scheduled');

    // MD2: 1v3 (18:00), 2v4 (21:00)
    insert.run(t[0], t[2], `2026-06-${String(dates.md2).padStart(2,'0')}T18:00:00Z`, 'group', g, 'scheduled');
    insert.run(t[1], t[3], `2026-06-${String(dates.md2).padStart(2,'0')}T21:00:00Z`, 'group', g, 'scheduled');

    // MD3: 1v4 (18:00), 2v3 (21:00)
    insert.run(t[0], t[3], `2026-06-${String(dates.md3).padStart(2,'0')}T18:00:00Z`, 'group', g, 'scheduled');
    insert.run(t[1], t[2], `2026-06-${String(dates.md3).padStart(2,'0')}T21:00:00Z`, 'group', g, 'scheduled');
  }

  // ---- Get current match IDs ----
  const allMatches = db.prepare('SELECT id, phase, group_name, home_team FROM matches ORDER BY id').all();
  const groupCount = 72;

  // ---- Round of 32 (match IDs 73-104) ----
  const r32Label = ['1A','2B','1C','2D','1E','2F','1G','2H','1I','2J','1K','2L','1B','2A','1D','2C','1F','2E','1H','2G','1J','2I','1L','2K','3A','3B','3C','3D','3E','3F','3G','3H'];
  const r32Pairs = [];
  for (let i = 0; i < 16; i++) {
    r32Pairs.push([r32Label[i*2], r32Label[i*2+1]]);
  }
  const r32Days = [28, 28, 29, 29, 30, 30, 1, 1]; // Jun 28-Jul 1
  const r32Month = [6,6,6,6,6,6,7,7];
  for (let i = 0; i < 16; i++) {
    const day = r32Days[i];
    const mon = r32Month[i];
    const hh = i % 2 === 0 ? 18 : 21;
    const dateStr = `2026-${String(mon).padStart(2,'0')}-${String(day).padStart(2,'0')}T${String(hh).padStart(2,'0')}:00:00Z`;
    insert.run(r32Pairs[i][0], r32Pairs[i][1], dateStr, 'round_of_32', null, 'scheduled');
  }

  // ---- Round of 16 (match IDs 105-120) ----
  const r16Days = [4, 4, 5, 5, 6, 6, 7, 7]; // Jul 4-7
  for (let i = 0; i < 8; i++) {
    const day = r16Days[i];
    const hh = i % 2 === 0 ? 18 : 21;
    const dateStr = `2026-07-${String(day).padStart(2,'0')}T${String(hh).padStart(2,'0')}:00:00Z`;
    // W73, W74, etc reference the R32 match IDs
    insert.run(`W${73 + i*2}`, `W${73 + i*2 + 1}`, dateStr, 'round_of_16', null, 'scheduled');
  }

  // ---- Quarterfinals (match IDs 121-124) ----
  const qfDays = [10, 10, 11, 11]; // Jul 10-11
  for (let i = 0; i < 4; i++) {
    const day = qfDays[i];
    const hh = i % 2 === 0 ? 18 : 21;
    const dateStr = `2026-07-${String(day).padStart(2,'0')}T${String(hh).padStart(2,'0')}:00:00Z`;
    insert.run(`W${105 + i*2}`, `W${105 + i*2 + 1}`, dateStr, 'quarterfinal', null, 'scheduled');
  }

  // ---- Semifinals (match IDs 125-126) ----
  for (let i = 0; i < 2; i++) {
    const day = 14 + i;
    const dateStr = `2026-07-${String(day).padStart(2,'0')}T21:00:00Z`;
    insert.run(`W${121 + i*2}`, `W${121 + i*2 + 1}`, dateStr, 'semifinal', null, 'scheduled');
  }

  // ---- Third place (ID 127) ----
  insert.run('LSF1', 'LSF2', '2026-07-18T21:00:00Z', 'third_place', null, 'scheduled');

  // ---- Final (ID 128) ----
  insert.run('WSF1', 'WSF2', '2026-07-19T22:00:00Z', 'final', null, 'scheduled');

  const total = db.prepare('SELECT COUNT(*) as c FROM matches').get();
  console.log(`✅ ${total.c} partidos insertados (72 grupo + 32 eliminatoria)`);
}

module.exports = { seedMatches, groups, groupTeams };

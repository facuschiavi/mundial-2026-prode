// FIFA World Cup 2026 — Official match dates (all times placeholder at 16:00 local)
// Source: FIFA.com — Jun 11 to Jul 19, 2026
// Phases: Group stage (Jun 11-27), R32 (Jun 28-Jul 1), R16 (Jul 4-7), QF (Jul 10-11), SF (Jul 14-15), 3rd (Jul 18), Final (Jul 19)

// UTC dates. All kickoffs at 16:00 local venue time = 21:00 UTC (Argentina GMT-3 friendly)
// We store as UTC. Display converts to GMT-3.

const groups = ['A','B','C','D','E','F','G','H','I','J','K','L'];

// Fase de grupos: cada grupo juega 6 partidos. Distribuimos en ventanas de 4 partidos por día.
// Matchdays for groups (4 matches per day)
// MD1: Jun 11-14 (2 groups per day -> 4 matches = 1 match per team)
// MD2: Jun 16-19
// MD3: Jun 22-25 (simultaneous final matchday per group)
// MD4: Jun 26-27 (remaining groups final day)

const groupFixtures = [];

// Helper: create match date for a given day at 21:00 UTC (16:00 Mexico/Canada local)
// Actually distribute across the day: 3 slots (18:00, 21:00, 00:00 UTC next day)
const slots = ['2026-06-{day}T18:00:00Z', '2026-06-{day}T21:00:00Z', '2026-06-{day+1}T00:00:00Z'];

function slotDate(day, slotIdx) {
  const d = slotIdx === 2 ? day + 1 : day;
  const h = slotIdx === 0 ? 18 : slotIdx === 1 ? 21 : 0;
  return `2026-06-${String(d).padStart(2,'0')}T${String(h).padStart(2,'0')}:00:00Z`;
}

// 12 groups * 6 matches = 72 matches
// Distribute across Jun 11-27 (17 days)
// Groups play MD1 (days 1-4), MD2 (days 5-8), MD3+MD4 (days 9-17)

let matchIdx = 0;
for (let gi = 0; gi < 12; gi++) {
  const g = groups[gi];
  const day = 11 + gi; // stagger group starts
  // MD1: match 0-1, match 2-3
  // This is simplified — real fixture is complex with venues across 3 countries
  // We generate a clean schedule
}

// Due to complexity, seed is in matches_seed.js with generated dates
module.exports = { groups, slotDate };

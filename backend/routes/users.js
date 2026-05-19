const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/users/ranking — leaderboard público
router.get('/ranking', (req, res) => {
  const ranking = db.prepare(`
    SELECT 
      u.id, u.name, u.avatar_url,
      COALESCE(SUM(pt.points_earned), 0) as total_points,
      COUNT(DISTINCT pt.match_id) as matches_predicted
    FROM users u
    LEFT JOIN points pt ON pt.user_id = u.id
    GROUP BY u.id
    ORDER BY total_points DESC
  `).all();

  res.json({ ranking });
});

// GET /api/users/:id — perfil público
router.get('/:id', (req, res) => {
  const user = db.prepare(`SELECT id, name, avatar_url FROM users WHERE id = ?`).get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

  const predictions = db.prepare(`
    SELECT p.*, m.home_team, m.away_team, m.match_date, m.home_score, m.away_score, m.status, m.phase,
           pt.points_earned
    FROM predictions p
    JOIN matches m ON m.id = p.match_id
    LEFT JOIN points pt ON pt.match_id = p.match_id AND pt.user_id = p.user_id
    WHERE p.user_id = ?
    ORDER BY m.match_date ASC
  `).all(user.id);

  res.json({ user, predictions });
});

// GET /api/groups/standings — tabla de posiciones por grupo
router.get('/groups/standings', (req, res) => {
  const groups = ['A','B','C','D','E','F','G','H','I','J','K','L'];
  const standings = {};

  // Get all finished group matches
  const matches = db.prepare(`
    SELECT * FROM matches 
    WHERE phase = 'group' AND status = 'finished'
  `).all();

  // Build standings per group
  for (const g of groups) {
    const groupMatches = matches.filter(m => m.group_name === g);
    const teams = {};

    for (const m of groupMatches) {
      for (const team of [m.home_team, m.away_team]) {
        if (!teams[team]) {
          teams[team] = { team, pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dif: 0, pts: 0 };
        }
      }
      const ht = teams[m.home_team];
      const at = teams[m.away_team];
      ht.pj++; at.pj++;
      ht.gf += m.home_score; ht.gc += m.away_score;
      at.gf += m.away_score; at.gc += m.home_score;

      if (m.home_score > m.away_score) {
        ht.g++; ht.pts += 3;
        at.p++;
      } else if (m.home_score < m.away_score) {
        at.g++; at.pts += 3;
        ht.p++;
      } else {
        ht.e++; ht.pts += 1;
        at.e++; at.pts += 1;
      }
    }

    for (const t of Object.values(teams)) {
      t.dif = t.gf - t.gc;
    }

    // Sort: points > goal difference > goals for > head-to-head (simplified)
    const sorted = Object.values(teams).sort((a, b) => {
      if (b.pts !== a.pts) return b.pts - a.pts;
      if (b.dif !== a.dif) return b.dif - a.dif;
      return b.gf - a.gf;
    });

    standings[g] = sorted;
  }

  res.json({ standings });
});

module.exports = router;

const express = require('express');
const db = require('../db');
const isAuth = require('../middleware/isAuth');
const isAdmin = require('../middleware/isAdmin');

const router = express.Router();

// GET /api/admin/predictions — todas las apuestas de todos (solo admin)
router.get('/predictions', isAuth, isAdmin, (req, res) => {
  const rows = db.prepare(`
    SELECT 
      u.name as user_name,
      u.email as user_email,
      m.id as match_id,
      m.home_team,
      m.away_team,
      m.match_date,
      m.phase,
      m.group_name,
      m.home_score as actual_home,
      m.away_score as actual_away,
      p.predicted_home,
      p.predicted_away,
      COALESCE(pt.points, 0) as points
    FROM users u
    JOIN predictions p ON p.user_id = u.id
    JOIN matches m ON m.id = p.match_id
    LEFT JOIN points pt ON pt.user_id = u.id AND pt.match_id = m.id
    ORDER BY m.match_date, u.name
  `).all();

  // Agrupar por usuario
  const byUser = {};
  for (const r of rows) {
    if (!byUser[r.user_email]) {
      byUser[r.user_email] = { name: r.user_name, email: r.user_email, predictions: [], totalPts: 0 };
    }
    byUser[r.user_email].predictions.push({
      match_id: r.match_id,
      home_team: r.home_team,
      away_team: r.away_team,
      match_date: r.match_date,
      phase: r.phase,
      group_name: r.group_name,
      actual: r.actual_home !== null ? `${r.actual_home}-${r.actual_away}` : null,
      predicted: `${r.predicted_home}-${r.predicted_away}`,
      points: r.points,
    });
    byUser[r.user_email].totalPts += r.points;
  }

  res.json({ users: Object.values(byUser) });
});

module.exports = router;

const express = require('express');
const db = require('../db');
const isAuth = require('../middleware/isAuth');

const router = express.Router();

// POST /api/predictions — crear o actualizar pronóstico
router.post('/', isAuth, (req, res) => {
  const { match_id, predicted_home, predicted_away } = req.body;
  const userId = req.user.id;

  if (!match_id || predicted_home === undefined || predicted_away === undefined) {
    return res.status(400).json({ error: 'Faltan datos: match_id, predicted_home, predicted_away' });
  }

  if (!Number.isInteger(predicted_home) || !Number.isInteger(predicted_away) ||
      predicted_home < 0 || predicted_away < 0) {
    return res.status(400).json({ error: 'Los goles deben ser enteros no negativos' });
  }

  const match = db.prepare(`SELECT * FROM matches WHERE id = ?`).get(match_id);
  if (!match) return res.status(404).json({ error: 'Partido no encontrado' });

  // Check match hasn't started
  const matchDate = new Date(match.match_date);
  const now = new Date();
  if (matchDate <= now) {
    return res.status(400).json({ error: 'El partido ya comenzó, no se puede pronosticar' });
  }

  // Upsert
  const existing = db.prepare(`SELECT id FROM predictions WHERE user_id = ? AND match_id = ?`).get(userId, match_id);

  if (existing) {
    db.prepare(`
      UPDATE predictions SET predicted_home = ?, predicted_away = ?, updated_at = datetime('now')
      WHERE user_id = ? AND match_id = ?
    `).run(predicted_home, predicted_away, userId, match_id);
  } else {
    db.prepare(`
      INSERT INTO predictions (user_id, match_id, predicted_home, predicted_away)
      VALUES (?, ?, ?, ?)
    `).run(userId, match_id, predicted_home, predicted_away);
  }

  const prediction = db.prepare(`
    SELECT * FROM predictions WHERE user_id = ? AND match_id = ?
  `).get(userId, match_id);

  res.json({ success: true, prediction });
});

// GET /api/predictions/mine — mis pronósticos
router.get('/mine', isAuth, (req, res) => {
  const predictions = db.prepare(`
    SELECT p.*, m.home_team, m.away_team, m.match_date, m.home_score, m.away_score, m.status, m.phase, m.group_name,
           pt.points_earned
    FROM predictions p
    JOIN matches m ON m.id = p.match_id
    LEFT JOIN points pt ON pt.match_id = p.match_id AND pt.user_id = p.user_id
    WHERE p.user_id = ?
    ORDER BY m.match_date ASC
  `).all(req.user.id);

  res.json({ predictions });
});

module.exports = router;

const express = require('express');
const db = require('../db');
const isAuth = require('../middleware/isAuth');
const isAdmin = require('../middleware/isAdmin');

const router = express.Router();

// GET /api/matches — todos los partidos (con pronóstico del usuario si logueado)
router.get('/', (req, res) => {
  const userId = req.isAuthenticated() ? req.user.id : null;

  let matches;
  if (userId) {
    matches = db.prepare(`
      SELECT 
        m.*,
        p.predicted_home, p.predicted_away,
        pt.points_earned
      FROM matches m
      LEFT JOIN predictions p ON p.match_id = m.id AND p.user_id = ?
      LEFT JOIN points pt ON pt.match_id = m.id AND pt.user_id = ?
      ORDER BY m.match_date ASC, m.id ASC
    `).all(userId, userId);
  } else {
    matches = db.prepare(`
      SELECT m.*, NULL as predicted_home, NULL as predicted_away, NULL as points_earned
      FROM matches m
      ORDER BY m.match_date ASC, m.id ASC
    `).all();
  }

  res.json({ matches });
});

// GET /api/matches/:id
router.get('/:id', (req, res) => {
  const userId = req.isAuthenticated() ? req.user.id : null;
  const match = db.prepare(`
    SELECT m.*,
      p.predicted_home, p.predicted_away,
      pt.points_earned
    FROM matches m
    LEFT JOIN predictions p ON p.match_id = m.id AND p.user_id = ?
    LEFT JOIN points pt ON pt.match_id = m.id AND pt.user_id = ?
    WHERE m.id = ?
  `).get(userId, userId, req.params.id);

  if (!match) return res.status(404).json({ error: 'Partido no encontrado' });
  res.json({ match });
});

// GET /api/matches/group/:groupName — partidos de un grupo
router.get('/group/:groupName', (req, res) => {
  const userId = req.isAuthenticated() ? req.user.id : null;
  const groupName = req.params.groupName.toUpperCase();
  const matches = db.prepare(`
    SELECT m.*,
      p.predicted_home, p.predicted_away,
      pt.points_earned
    FROM matches m
    LEFT JOIN predictions p ON p.match_id = m.id AND p.user_id = ?
    LEFT JOIN points pt ON pt.match_id = m.id AND pt.user_id = ?
    WHERE m.group_name = ? AND m.phase = 'group'
    ORDER BY m.match_date ASC
  `).all(userId, userId, groupName);

  res.json({ matches, groupName });
});

// POST /api/matches/:id/result (solo admin)
router.post('/:id/result', isAuth, isAdmin, (req, res) => {
  const { home_score, away_score } = req.body;
  const matchId = parseInt(req.params.id);

  if (home_score === undefined || away_score === undefined || 
      !Number.isInteger(home_score) || !Number.isInteger(away_score) ||
      home_score < 0 || away_score < 0) {
    return res.status(400).json({ error: 'Scores must be non-negative integers' });
  }

  const match = db.prepare(`SELECT * FROM matches WHERE id = ?`).get(matchId);
  if (!match) return res.status(404).json({ error: 'Partido no encontrado' });

  // Update match result
  db.prepare(`UPDATE matches SET home_score = ?, away_score = ?, status = 'finished' WHERE id = ?`)
    .run(home_score, away_score, matchId);

  // Calculate points for all predictions of this match
  const predictions = db.prepare(`SELECT * FROM predictions WHERE match_id = ?`).all(matchId);

  const insertPoint = db.prepare(`
    INSERT OR REPLACE INTO points (user_id, match_id, points_earned)
    VALUES (?, ?, ?)
  `);

  const updatePrediction = db.prepare(`UPDATE predictions SET updated_at = datetime('now') WHERE id = ?`);

  for (const pred of predictions) {
    let points = 0;
    if (pred.predicted_home === home_score && pred.predicted_away === away_score) {
      points = 3; // Exacto
    } else {
      // Check winner/draw
      const actualDiff = home_score - away_score;
      const predDiff = pred.predicted_home - pred.predicted_away;
      if ((actualDiff > 0 && predDiff > 0) || 
          (actualDiff < 0 && predDiff < 0) || 
          (actualDiff === 0 && predDiff === 0)) {
        points = 1; // Ganador/empate acertado
      }
    }
    insertPoint.run(pred.user_id, matchId, points);
  }

  // For knockout: propagate winner to next match
  if (match.phase !== 'group' && match.next_match_id) {
    const nextMatch = db.prepare(`SELECT * FROM matches WHERE id = ?`).get(match.next_match_id);
    if (nextMatch) {
      const winner = home_score > away_score ? match.home_team : match.away_team;
      const isHome = match.next_slot === 'home';
      const field = isHome ? 'home_team' : 'away_team';
      db.prepare(`UPDATE matches SET ${field} = ? WHERE id = ?`).run(winner, match.next_match_id);
    }
  }

  res.json({ success: true, predictions_calculated: predictions.length });
});

module.exports = router;

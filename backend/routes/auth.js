const express = require('express');
const passport = require('passport');
const db = require('../db');

const router = express.Router();

// GET /auth/google — iniciar login
router.get('/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// GET /auth/google/callback — callback de Google
router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: '/login?error=google' }),
  (req, res) => {
    res.redirect(`${process.env.FRONTEND_URL || 'https://prode.facuschiavi.com'}/`);
  }
);

// GET /auth/me — usuario actual
router.get('/me', (req, res) => {
  if (req.isAuthenticated()) {
    res.json({
      user: {
        id: req.user.id,
        email: req.user.email,
        name: req.user.name,
        avatar_url: req.user.avatar_url,
        isAdmin: req.user.email === process.env.ADMIN_EMAIL,
      }
    });
  } else {
    res.json({ user: null });
  }
});

// GET /auth/logout
router.get('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy(() => {
      res.redirect('/');
    });
  });
});

module.exports = router;

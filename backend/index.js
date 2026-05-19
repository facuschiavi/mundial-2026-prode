require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });

const express = require('express');
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const cors = require('cors');
const path = require('path');
const db = require('./db');
const NodeCache = require('node-cache');
const { flags } = require('./data/flags');

// Cache for frequent reads (TTL: 30s for matches, 60s for ranking)
const cache = new NodeCache({ stdTTL: 30, checkperiod: 60 });
const rankingCache = new NodeCache({ stdTTL: 60 });

// Passport serialization
passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser((id, done) => {
  const user = db.prepare(`SELECT * FROM users WHERE id = ?`).get(id);
  done(null, user || null);
});

// Google OAuth strategy — skip if no credentials configured
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    (accessToken, refreshToken, profile, done) => {
      const email = profile.emails?.[0]?.value;
      if (!email) return done(new Error('No email from Google'));

      let user = db.prepare(`SELECT * FROM users WHERE google_id = ?`).get(profile.id);

      if (user) {
        db.prepare(`UPDATE users SET name = ?, avatar_url = ?, email = ? WHERE id = ?`)
          .run(profile.displayName, profile.photos?.[0]?.value || null, email, user.id);
      } else {
        const result = db.prepare(`INSERT INTO users (google_id, email, name, avatar_url) VALUES (?, ?, ?, ?)`)
          .run(profile.id, email, profile.displayName, profile.photos?.[0]?.value || null);
        user = db.prepare(`SELECT * FROM users WHERE id = ?`).get(result.lastInsertRowid);
      }

      return done(null, user);
    }
  ));
} else {
  console.log('⚠️  Google OAuth no configurado. Login deshabilitado.');
  console.log('   Configurá GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET en .env');
}

// App setup
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'https://prode.facuschiavi.com',
  credentials: true,
}));
app.use(express.json());

// Session
const SQLiteStore = require('connect-sqlite3')(session);
app.use(session({
  store: new SQLiteStore({ db: 'sessions.db', dir: path.resolve(__dirname, '..', 'db') }),
  secret: process.env.SESSION_SECRET || 'mundial2026-prode-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    httpOnly: true,
    secure: false, // set to true if HTTPS
    sameSite: 'lax',
  }
}));

app.use(passport.initialize());
app.use(passport.session());

// API Routes
app.use('/auth', require('./routes/auth'));
app.use('/api/matches', require('./routes/matches'));
app.use('/api/predictions', require('./routes/predictions'));
app.use('/api/users', require('./routes/users'));
app.use('/api/admin', require('./routes/admin'));

// Flags endpoint
app.get('/api/flags', (req, res) => {
  res.json({ flags });
});

// Groups standings endpoint (cached)
app.get('/api/groups/standings', (req, res) => {
  const cached = cache.get('groups_standings');
  if (cached) return res.json({ standings: cached });

  const groups = ['A','B','C','D','E','F','G','H','I','J','K','L'];
  const standings = {};
  const finishedMatches = db.prepare(`SELECT * FROM matches WHERE phase = 'group' AND status = 'finished'`).all();

  for (const g of groups) {
    const groupMatches = finishedMatches.filter(m => m.group_name === g);
    const teams = {};
    for (const m of groupMatches) {
      for (const team of [m.home_team, m.away_team]) {
        if (!teams[team]) teams[team] = { team, pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dif: 0, pts: 0 };
      }
      const ht = teams[m.home_team];
      const at = teams[m.away_team];
      ht.pj++; at.pj++;
      ht.gf += m.home_score; ht.gc += m.away_score;
      at.gf += m.away_score; at.gc += m.home_score;
      if (m.home_score > m.away_score) { ht.g++; ht.pts += 3; at.p++; }
      else if (m.home_score < m.away_score) { at.g++; at.pts += 3; ht.p++; }
      else { ht.e++; ht.pts += 1; at.e++; at.pts += 1; }
    }
    for (const t of Object.values(teams)) t.dif = t.gf - t.gc;
    standings[g] = Object.values(teams).sort((a, b) => b.pts - a.pts || b.dif - a.dif || b.gf - a.gf);
  }

  cache.set('groups_standings', standings);
  res.json({ standings });
});

// Ranking endpoint (cached)
app.get('/api/users/ranking', (req, res) => {
  const cached = rankingCache.get('ranking');
  if (cached) return res.json({ ranking: cached });

  const ranking = db.prepare(`
    SELECT u.id, u.name, u.avatar_url,
      COALESCE(SUM(pt.points_earned), 0) as total_points,
      COUNT(DISTINCT pt.match_id) as matches_predicted
    FROM users u
    LEFT JOIN points pt ON pt.user_id = u.id
    GROUP BY u.id
    ORDER BY total_points DESC
  `).all();

  rankingCache.set('ranking', ranking);
  res.json({ ranking });
});

// Invalidate caches when scores change
// (we'll call these from the result endpoint)
app.use((req, res, next) => {
  const originalJson = res.json.bind(res);
  res.json = function(body) {
    if (req.path.includes('/result') && req.method === 'POST') {
      cache.del('groups_standings');
      rankingCache.del('ranking');
    }
    return originalJson(body);
  };
  next();
});

// Serve static frontend in production
if (process.env.NODE_ENV === 'production') {
  const frontendBuild = path.resolve(__dirname, '..', 'frontend', 'dist');
  app.use(express.static(frontendBuild));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/auth')) return;
    res.sendFile(path.join(frontendBuild, 'index.html'));
  });
}

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Error interno del servidor' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🏆 Mundial 2026 Prode corriendo en puerto ${PORT}`);
  console.log(`   Auth: Google OAuth configurado`);
  console.log(`   DB: SQLite (${require('path').resolve(__dirname, '..', 'db', 'fixture.db')})`);
  console.log(`   Cache: activo (30s matches, 60s ranking)`);
});

const express = require('express');
const path = require('path');
const db = require('./database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 8000;
const JWT_SECRET = process.env.JWT_SECRET || 'bookecho-dev-secret';

app.use(express.json());

// ── Auto-seed on first run ──
const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
if (userCount === 0) {
  console.log('First run — seeding database...');
  require('./seed');
}

// ── Auth middleware ──
function getUser(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return 1; // demo: default user 1
  try {
    const payload = jwt.verify(auth.slice(7), JWT_SECRET);
    return payload.userId;
  } catch {
    return 1;
  }
}

// ── Auth routes ──
app.post('/api/auth/register', (req, res) => {
  const { username, password } = req.body;
  const existed = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existed) return res.status(400).json({ error: 'Username taken' });
  const hash = bcrypt.hashSync(password, 10);
  const r = db.prepare('INSERT INTO users (username, hashed_password) VALUES (?,?)').run(username, hash);
  const token = jwt.sign({ userId: r.lastInsertRowid }, JWT_SECRET, { expiresIn: '30d' });
  res.json({ access_token: token, token_type: 'bearer' });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user || !bcrypt.compareSync(password, user.hashed_password)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '30d' });
  res.json({ access_token: token, token_type: 'bearer' });
});

// ── Books ──
app.get('/api/books', (req, res) => {
  const uid = getUser(req);
  const { status } = req.query;
  let sql = 'SELECT * FROM books WHERE user_id = ?';
  const params = [uid];
  if (status) { sql += ' AND status = ?'; params.push(status); }
  res.json(db.prepare(sql).all(...params));
});

app.get('/api/books/:id', (req, res) => {
  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id);
  if (!book) return res.status(404).json({ error: 'Not found' });
  res.json(book);
});

app.post('/api/books', (req, res) => {
  const uid = getUser(req);
  const { title, author, cover_url, genre, status, total_pages } = req.body;
  const r = db.prepare(`INSERT INTO books (user_id,title,author,cover_url,genre,status,total_pages)
    VALUES (?,?,?,?,?,?,?)`).run(uid, title, author||'', cover_url||'', genre||'', status||'to_read', total_pages||0);
  res.json(db.prepare('SELECT * FROM books WHERE id = ?').get(r.lastInsertRowid));
});

app.put('/api/books/:id', (req, res) => {
  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id);
  if (!book) return res.status(404).json({ error: 'Not found' });
  const fields = ['title','author','cover_url','genre','status','total_pages','current_page','rating'];
  const updates = fields.filter(f => req.body[f] !== undefined).map(f => `${f} = ?`).join(', ');
  if (!updates) return res.json(book);
  const values = fields.filter(f => req.body[f] !== undefined).map(f => req.body[f]);
  db.prepare(`UPDATE books SET ${updates} WHERE id = ?`).run(...values, req.params.id);
  res.json(db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id));
});

app.delete('/api/books/:id', (req, res) => {
  db.prepare('DELETE FROM books WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ── Notes ──
app.get('/api/notes', (req, res) => {
  const uid = getUser(req);
  const { book_id } = req.query;
  let sql = 'SELECT * FROM notes WHERE user_id = ?';
  const params = [uid];
  if (book_id) { sql += ' AND book_id = ?'; params.push(book_id); }
  res.json(db.prepare(sql + ' ORDER BY created_at DESC').all(...params));
});

app.post('/api/notes', (req, res) => {
  const uid = getUser(req);
  const { book_id, content, tags } = req.body;
  const r = db.prepare(`INSERT INTO notes (user_id,book_id,content,tags) VALUES (?,?,?,?)`)
    .run(uid, book_id, content, tags||'');
  res.json(db.prepare('SELECT * FROM notes WHERE id = ?').get(r.lastInsertRowid));
});

app.delete('/api/notes/:id', (req, res) => {
  db.prepare('DELETE FROM notes WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ── Rituals ──
app.get('/api/rituals', (req, res) => {
  res.json(db.prepare('SELECT * FROM rituals WHERE user_id = ?').all(getUser(req)));
});

app.post('/api/rituals', (req, res) => {
  const uid = getUser(req);
  const { name, description } = req.body;
  const r = db.prepare(`INSERT INTO rituals (user_id,name,description) VALUES (?,?,?)`)
    .run(uid, name, description||'');
  res.json(db.prepare('SELECT * FROM rituals WHERE id = ?').get(r.lastInsertRowid));
});

app.post('/api/rituals/:id/checkin', (req, res) => {
  const ritual = db.prepare('SELECT * FROM rituals WHERE id = ?').get(req.params.id);
  if (!ritual) return res.status(404).json({ error: 'Not found' });
  const today = new Date().toISOString().slice(0, 10);
  if (ritual.last_checkin && ritual.last_checkin.slice(0, 10) === today) {
    return res.status(400).json({ error: 'Already checked in today' });
  }
  const daysSinceLast = ritual.last_checkin
    ? Math.floor((new Date() - new Date(ritual.last_checkin)) / 86400000)
    : 99;
  const newStreak = (ritual.last_checkin && daysSinceLast <= 2) ? ritual.streak + 1 : 1;
  db.prepare('UPDATE rituals SET streak = ?, last_checkin = datetime(\'now\') WHERE id = ?')
    .run(newStreak, req.params.id);
  res.json(db.prepare('SELECT * FROM rituals WHERE id = ?').get(req.params.id));
});

app.delete('/api/rituals/:id', (req, res) => {
  db.prepare('DELETE FROM rituals WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ── Chronicles ──
app.get('/api/chronicles', (req, res) => {
  res.json(db.prepare('SELECT * FROM chronicles WHERE user_id = ? ORDER BY created_at DESC')
    .all(getUser(req)));
});

app.post('/api/chronicles', (req, res) => {
  const uid = getUser(req);
  const { book_id, title, content, entry_type } = req.body;
  const r = db.prepare(`INSERT INTO chronicles (user_id,book_id,title,content,entry_type) VALUES (?,?,?,?,?)`)
    .run(uid, book_id || null, title, content, entry_type||'journal');
  res.json(db.prepare('SELECT * FROM chronicles WHERE id = ?').get(r.lastInsertRowid));
});

app.delete('/api/chronicles/:id', (req, res) => {
  db.prepare('DELETE FROM chronicles WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ── Dashboard ──
app.get('/api/dashboard', (req, res) => {
  const uid = getUser(req);
  const totalBooks = db.prepare('SELECT COUNT(*) as c FROM books WHERE user_id = ?').get(uid).c;
  const booksRead = db.prepare(`SELECT COUNT(*) as c FROM books WHERE user_id = ? AND status = 'completed'`).get(uid).c;
  const pages = db.prepare(`SELECT COALESCE(SUM(current_page),0) as done, COALESCE(SUM(total_pages),0) as total FROM books WHERE user_id = ? AND total_pages > 0`).get(uid);
  const readingProgress = pages.total > 0 ? Math.round((pages.done / pages.total) * 1000) / 10 : 0;
  const topStreak = db.prepare('SELECT COALESCE(MAX(streak),0) as s FROM rituals WHERE user_id = ?').get(uid).s;
  const recentNotes = db.prepare('SELECT * FROM notes WHERE user_id = ? ORDER BY created_at DESC LIMIT 5').all(uid);

  res.json({
    total_books: totalBooks,
    reading_progress: readingProgress,
    books_read: booksRead,
    current_streak: topStreak,
    recent_notes: recentNotes,
  });
});

// ── Serve static frontend ──
app.use(express.static(path.join(__dirname, 'app', 'static')));

// SPA fallback: for direct URLs, serve index.html
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found' });
  res.sendFile(path.join(__dirname, 'app', 'static', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`BookEcho running at http://localhost:${PORT}`);
});

require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();

// ── Auth config ───────────────────────────────────────────────────────────────

const PASSWORD = process.env.DASHBOARD_PASSWORD;
const SECRET   = process.env.DASHBOARD_SECRET || crypto.randomBytes(32).toString('hex');

if (!PASSWORD) {
  console.error('Ошибка: задай DASHBOARD_PASSWORD в файле .env');
  process.exit(1);
}

const makeToken  = () => crypto.createHmac('sha256', SECRET).update('ok').digest('hex');
const validToken = tok => {
  try {
    const expected = makeToken();
    return tok.length === expected.length && crypto.timingSafeEqual(Buffer.from(tok), Buffer.from(expected));
  } catch { return false; }
};

// ── Middleware ────────────────────────────────────────────────────────────────

app.use(cookieParser());
app.use(express.json());

// ── Auth routes (открыты без куки) ────────────────────────────────────────────

const loginPage = (error = false) => `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <title>Вход</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>* { font-family: 'Inter', system-ui, sans-serif; }</style>
</head>
<body class="bg-gray-50 min-h-screen flex items-center justify-center">
  <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 w-full max-w-sm">
    <h1 class="text-2xl font-bold text-gray-800 mb-1">Командный дашборд</h1>
    <p class="text-sm text-gray-400 mb-6">Введите пароль для входа</p>
    ${error ? `<div class="mb-4 px-3 py-2 bg-red-50 border border-red-100 rounded-lg text-sm text-red-600">Неверный пароль</div>` : ''}
    <form method="POST" action="/login" class="flex flex-col gap-3">
      <input type="password" name="password" autofocus required placeholder="Пароль"
        class="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 transition-all" />
      <button type="submit"
        class="bg-indigo-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-indigo-700 transition-colors">
        Войти
      </button>
    </form>
  </div>
</body>
</html>`;

app.get('/login', (req, res) => res.send(loginPage(req.query.error)));

app.post('/login', express.urlencoded({ extended: false }), (req, res) => {
  if (req.body.password === PASSWORD) {
    res.cookie('auth', makeToken(), { httpOnly: true, maxAge: 30 * 24 * 60 * 60 * 1000 });
    res.redirect('/');
  } else {
    res.redirect('/login?error=1');
  }
});

app.get('/logout', (req, res) => {
  res.clearCookie('auth');
  res.redirect('/login');
});

// ── Auth guard (всё ниже — только с валидной кукой) ───────────────────────────

app.use((req, res, next) => {
  if (validToken(req.cookies?.auth)) return next();
  res.redirect('/login');
});

// ── Static & Data ─────────────────────────────────────────────────────────────

app.use(express.static(path.join(__dirname, 'public')));

const DATA = path.join(__dirname, 'data');
if (!fs.existsSync(DATA)) fs.mkdirSync(DATA, { recursive: true });

// ── Goals ─────────────────────────────────────────────────────────────────────

function parseGoals(md) {
  const result = {};
  let cur = null;
  for (const line of md.split('\n')) {
    const sec = line.match(/^## (.+)$/);
    if (sec) { cur = sec[1].trim(); result[cur] = []; continue; }
    const item = line.match(/^- (green|yellow|red) \| (.+)$/);
    if (item && cur) result[cur].push({ status: item[1], text: item[2].trim() });
  }
  return result;
}

function serializeGoals(data) {
  let md = '# ИТ-Цели\n';
  for (const q of ['Q2', 'Q3', 'Год']) {
    if (!data[q]) continue;
    md += `\n## ${q}\n\n`;
    for (const g of data[q]) md += `- ${g.status} | ${g.text}\n`;
  }
  return md;
}

app.get('/api/goals', (req, res) => {
  try { res.json(parseGoals(fs.readFileSync(path.join(DATA, 'goals.md'), 'utf8'))); }
  catch { res.json({ Q2: [], Q3: [], 'Год': [] }); }
});

app.post('/api/goals', (req, res) => {
  fs.writeFileSync(path.join(DATA, 'goals.md'), serializeGoals(req.body));
  res.json({ ok: true });
});

// ── Projects ──────────────────────────────────────────────────────────────────

function parseProjects(md) {
  const projects = [];
  let cur = null;
  for (const line of md.split('\n')) {
    const proj = line.match(/^## (.+)$/);
    if (proj) { cur = { name: proj[1].trim(), tasks: [] }; projects.push(cur); continue; }
    const task = line.match(/^- (todo|in-progress|done) \| ([^|]*) \| ([^|]*) \| (.+)$/);
    if (task && cur) cur.tasks.push({ status: task[1], deadline: task[2].trim(), owner: task[3].trim(), text: task[4].trim() });
  }
  return projects;
}

function serializeProjects(projects) {
  let md = '# Проекты\n';
  for (const p of projects) {
    md += `\n## ${p.name}\n\n`;
    for (const t of p.tasks) md += `- ${t.status} | ${t.deadline || ''} | ${t.owner || ''} | ${t.text}\n`;
  }
  return md;
}

app.get('/api/projects', (req, res) => {
  try { res.json(parseProjects(fs.readFileSync(path.join(DATA, 'projects.md'), 'utf8'))); }
  catch { res.json([]); }
});

app.post('/api/projects', (req, res) => {
  fs.writeFileSync(path.join(DATA, 'projects.md'), serializeProjects(req.body));
  res.json({ ok: true });
});

// ── Kanban ────────────────────────────────────────────────────────────────────

function parseKanban(md) {
  const result = { todo: [], done: [] };
  let cur = null;
  for (const line of md.split('\n')) {
    const sec = line.match(/^## (.+)$/);
    if (sec) { cur = sec[1].toLowerCase().trim() === 'done' ? 'done' : 'todo'; continue; }
    const item = line.match(/^- (.+?) \| (\d{4}-\d{2}-\d{2})$/);
    if (item && cur) { result[cur].push({ text: item[1].trim(), date: item[2] }); continue; }
    const bare = line.match(/^- (.+)$/);
    if (bare && cur) result[cur].push({ text: bare[1].trim(), date: new Date().toISOString().slice(0, 10) });
  }
  return result;
}

function serializeKanban(data) {
  let md = '# Поручения\n\n## Todo\n\n';
  for (const c of (data.todo || [])) md += `- ${c.text} | ${c.date}\n`;
  md += '\n## Done\n\n';
  for (const c of (data.done || [])) md += `- ${c.text} | ${c.date}\n`;
  return md;
}

app.get('/api/kanban', (req, res) => {
  try { res.json(parseKanban(fs.readFileSync(path.join(DATA, 'kanban.md'), 'utf8'))); }
  catch { res.json({ todo: [], done: [] }); }
});

app.post('/api/kanban', (req, res) => {
  fs.writeFileSync(path.join(DATA, 'kanban.md'), serializeKanban(req.body));
  res.json({ ok: true });
});

// ── Start ─────────────────────────────────────────────────────────────────────

app.listen(3000, () => console.log('http://localhost:3000'));

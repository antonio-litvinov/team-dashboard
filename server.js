const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());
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

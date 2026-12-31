const express = require('express');
const path = require('path');
const fs = require('fs');
const { randomUUID } = require('crypto');

const PORT = process.env.PORT || 3012;
// Snippets are private, so only this computer can open the app by default.
const HOST = process.env.HOST || '127.0.0.1';
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'snippets.json');

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Example snippets for the first start
const examples = [
  {
    id: 'snip-1',
    title: 'Atomic Redis Distributed Mutex Lock',
    language: 'javascript',
    tags: ['Redis', 'Distributed-Systems', 'Concurrency'],
    code: `// Acquire an atomic lock with expiration (TTL)
async function acquireLock(redisClient, lockKey, ttlMs = 5000) {
  const token = crypto.randomUUID();
  const acquired = await redisClient.set(lockKey, token, {
    NX: true, // Only set if not already present
    PX: ttlMs // Expiration in milliseconds
  });
  return acquired ? token : null;
}`,
    description: 'Guarantees single worker execution across multi-instance clusters.',
    createdAt: '2026-10-14'
  },
  {
    id: 'snip-2',
    title: 'High-Throughput PostgreSQL Indexing Strategy',
    language: 'sql',
    tags: ['PostgreSQL', 'Database', 'Indexing'],
    code: `-- Create concurrent B-Tree index without table lock
CREATE INDEX CONCURRENTLY idx_orders_user_created 
ON orders (user_id, created_at DESC)
WHERE status != 'cancelled';`,
    description: 'Partial multi-column index optimized for dashboard feed sorting.',
    createdAt: '2026-10-15'
  },
  {
    id: 'snip-3',
    title: 'Docker Compose Production Nginx & SSL Proxy',
    language: 'yaml',
    tags: ['Docker', 'DevOps', 'Nginx'],
    code: `services:
  reverse-proxy:
    image: nginx:alpine-slim
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - /etc/letsencrypt:/etc/letsencrypt:ro`,
    description: 'Minimal production reverse proxy configuration template.',
    createdAt: '2026-10-15'
  }
];

let snippets = load();

function load() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return examples;
    throw new Error(`Could not read ${DATA_FILE}: ${err.message}`);
  }
}

// Written to a second file first, so a crash cannot leave half a file.
function save() {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE + '.tmp', JSON.stringify(snippets, null, 2));
  fs.renameSync(DATA_FILE + '.tmp', DATA_FILE);
}

const text = (value) => (typeof value === 'string' ? value : '');

// APIs
app.get('/api/snippets', (req, res) => {
  const [q, tag, lang] = [req.query.q, req.query.tag, req.query.lang].map(text);
  let filtered = snippets;

  // Every word has to appear somewhere in the title, description, tags or code.
  const words = q.toLowerCase().split(/\s+/).map(w => w.replace(/^#/, '')).filter(Boolean);
  if (words.length) {
    filtered = filtered.filter(s => {
      const haystack = [s.title, s.description, s.tags.join(' '), s.code].join('\n').toLowerCase();
      return words.every(w => haystack.includes(w));
    });
  }
  if (tag) {
    filtered = filtered.filter(s => s.tags.map(t => t.toLowerCase()).includes(tag.toLowerCase()));
  }
  if (lang) {
    filtered = filtered.filter(s => s.language.toLowerCase() === lang.toLowerCase());
  }

  res.json(filtered);
});

app.post('/api/snippets', (req, res) => {
  const [title, language, description] = [req.body.title, req.body.language, req.body.description].map(v => text(v).trim());
  const code = text(req.body.code);
  const tags = Array.isArray(req.body.tags) ? req.body.tags.map(text) : text(req.body.tags).split(',');
  if (!title || !code.trim()) return res.status(400).json({ error: 'Title and code are required' });

  const newSnippet = {
    id: randomUUID(),
    title,
    language: language || 'javascript',
    tags: tags.map(t => t.trim().replace(/^#/, '')).filter(Boolean),
    code,
    description,
    createdAt: new Date().toISOString().split('T')[0]
  };

  snippets = [newSnippet, ...snippets];
  save();
  res.status(201).json(newSnippet);
});

app.delete('/api/snippets/:id', (req, res) => {
  if (!snippets.some(s => s.id === req.params.id)) return res.status(404).json({ error: 'Snippet not found' });
  snippets = snippets.filter(s => s.id !== req.params.id);
  save();
  res.json({ success: true });
});

// Markdown export endpoint
app.get('/api/export/markdown', (req, res) => {
  let md = '# 📚 Developer Snippet Vault\n\nExported on ' + new Date().toLocaleDateString() + '\n\n---\n\n';
  snippets.forEach(s => {
    // The fence must be longer than any run of backticks inside the code.
    const longest = Math.max(0, ...(s.code.match(/`+/g) || []).map(run => run.length));
    const fence = '`'.repeat(Math.max(3, longest + 1));
    md += `### ${s.title}\n`;
    if (s.description) md += `*${s.description}*\n\n`;
    md += `**Tags:** ${s.tags.join(', ')} | **Language:** ${s.language}\n\n`;
    md += `${fence}${s.language}\n${s.code}\n${fence}\n\n---\n\n`;
  });

  res.setHeader('Content-Type', 'text/markdown');
  res.setHeader('Content-Disposition', 'attachment; filename="CodeVault-Export.md"');
  res.send(md);
});

app.listen(PORT, HOST, () => {
  console.log('⚡ CodeVault is running at http://localhost:' + PORT);
});

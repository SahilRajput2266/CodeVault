const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory snippet store with rich default engineering templates
let snippets = [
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

// APIs
app.get('/api/snippets', (req, res) => {
  const { q, tag, lang } = req.query;
  let filtered = snippets;

  if (q) {
    const query = q.toLowerCase();
    filtered = filtered.filter(s => 
      s.title.toLowerCase().includes(query) || 
      s.description.toLowerCase().includes(query) || 
      s.code.toLowerCase().includes(query)
    );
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
  const { title, language, tags, code, description } = req.body;
  if (!title || !code) return res.status(400).json({ error: 'Title and code are required' });

  const newSnippet = {
    id: 'snip-' + Date.now(),
    title,
    language: language || 'javascript',
    tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t => t.trim()) : []),
    code,
    description: description || '',
    createdAt: new Date().toISOString().split('T')[0]
  };

  snippets.unshift(newSnippet);
  res.status(201).json(newSnippet);
});

app.delete('/api/snippets/:id', (req, res) => {
  snippets = snippets.filter(s => s.id !== req.params.id);
  res.json({ success: true });
});

// Markdown export endpoint
app.get('/api/export/markdown', (req, res) => {
  let md = '# 📚 Developer Snippet Vault\n\nExported on ' + new Date().toLocaleDateString() + '\n\n---\n\n';
  snippets.forEach(s => {
    md += `### ${s.title}\n`;
    md += `*${s.description}*\n\n`;
    md += `**Tags:** ${s.tags.join(', ')} | **Language:** ${s.language}\n\n`;
    md += `\\`\\`${s.language}\n${s.code}\n\\`\\`\n\n---\n\n`;
  });

  res.setHeader('Content-Type', 'text/markdown');
  res.setHeader('Content-Disposition', 'attachment; filename="CodeVault-Export.md"');
  res.send(md);
});

const PORT = process.env.PORT || 3012;
app.listen(PORT, () => {
  console.log('⚡ CodeVault Server active at http://localhost:' + PORT);
});

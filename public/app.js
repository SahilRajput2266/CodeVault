let snippets = [];
let currentLangFilter = '';
let currentSearch = '';
let latestRequest = 0;

const snippetsContainer = document.getElementById('snippetsContainer');
const searchInput = document.getElementById('searchInput');
const addModal = document.getElementById('addModal');
const openAddModalBtn = document.getElementById('openAddModalBtn');
const closeAddModalBtn = document.getElementById('closeAddModalBtn');
const cancelAddBtn = document.getElementById('cancelAddBtn');
const addSnippetForm = document.getElementById('addSnippetForm');

openAddModalBtn.onclick = () => addModal.classList.add('active');
closeAddModalBtn.onclick = () => addModal.classList.remove('active');
cancelAddBtn.onclick = () => addModal.classList.remove('active');

document.querySelectorAll('.lang-pill').forEach(pill => {
  pill.onclick = () => {
    document.querySelectorAll('.lang-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    currentLangFilter = pill.dataset.lang;
    fetchSnippets();
  };
});

searchInput.oninput = (e) => {
  currentSearch = e.target.value.trim();
  fetchSnippets();
};

async function fetchSnippets() {
  const params = new URLSearchParams();
  if (currentSearch) params.append('q', currentSearch);
  if (currentLangFilter) params.append('lang', currentLangFilter);

  // Typing fast sends several searches; only the newest answer may be shown.
  const request = ++latestRequest;
  const res = await fetch('/api/snippets?' + params.toString());
  const found = await res.json();
  if (request !== latestRequest) return;
  snippets = found;
  renderSnippets();
}

function renderSnippets() {
  snippetsContainer.innerHTML = '';
  if (snippets.length === 0) {
    snippetsContainer.innerHTML = '<div style="grid-column: 1/-1; text-align: center; color: #64748B; padding: 3rem;">No snippets match your filter.</div>';
    return;
  }

  snippets.forEach(snip => {
    const card = document.createElement('div');
    card.className = 'snippet-card';

    const tagsHtml = (snip.tags || []).map(t => `<span class="snip-tag">#${escapeHtml(t)}</span>`).join('');

    card.innerHTML = `
      <div class="snip-header">
        <div class="snip-title">${escapeHtml(snip.title)}</div>
        <div class="snip-actions">
          <button class="copy-snip-btn">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
            Copy
          </button>
          <button class="del-snip-btn" aria-label="Delete ${escapeHtml(snip.title)}">&times;</button>
        </div>
      </div>
      ${snip.description ? `<div class="snip-desc">${escapeHtml(snip.description)}</div>` : ''}
      <div class="snip-code-wrap">
        <pre><code class="language-${escapeHtml(snip.language)}">${escapeHtml(snip.code)}</code></pre>
      </div>
      <div class="snip-footer">
        <div class="snip-tags">${tagsHtml}</div>
        <div class="snip-lang">${escapeHtml(snip.language)}</div>
      </div>
    `;
    card.querySelector('.copy-snip-btn').onclick = (e) => copyCode(e.currentTarget, snip.code);
    card.querySelector('.del-snip-btn').onclick = () => deleteSnippet(snip.id);
    snippetsContainer.appendChild(card);
  });

  // Colours come from a CDN; without internet the code still shows in plain text.
  if (window.hljs) snippetsContainer.querySelectorAll('pre code').forEach(block => hljs.highlightElement(block));
}

async function copyCode(btn, code) {
  await navigator.clipboard.writeText(code);
  const orig = btn.innerHTML;
  btn.innerHTML = '✓ Copied';
  setTimeout(() => btn.innerHTML = orig, 1500);
}

async function deleteSnippet(id) {
  if (!confirm('Delete this code snippet?')) return;
  await fetch('/api/snippets/' + id, { method: 'DELETE' });
  fetchSnippets();
}

addSnippetForm.onsubmit = async (e) => {
  e.preventDefault();
  const title = document.getElementById('snipTitle').value.trim();
  const language = document.getElementById('snipLanguage').value;
  const tags = document.getElementById('snipTags').value.trim();
  const description = document.getElementById('snipDesc').value.trim();
  const code = document.getElementById('snipCode').value;

  const res = await fetch('/api/snippets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, language, tags, description, code })
  });

  if (res.ok) {
    addSnippetForm.reset();
    addModal.classList.remove('active');
    fetchSnippets();
  }
};

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

fetchSnippets();

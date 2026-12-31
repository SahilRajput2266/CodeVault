# ⚡ CodeVault
> **Local-first developer code snippet manager, syntax highlighter & markdown cheat-sheet exporter.**

![License](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)
![Node](https://img.shields.io/badge/Node.js-18%2B-green.svg?style=flat-square&logo=nodedotjs)
![Design](https://img.shields.io/badge/UI-Obsidian_Glassmorphism-0EA5E9.svg?style=flat-square)
![Category](https://img.shields.io/badge/Category-Developer_Productivity-10B981.svg?style=flat-square)

---

## 🌟 Overview
**CodeVault** is a code notebook that runs on your own computer. Your snippets are saved in one file, `data/snippets.json`, and only your computer can open the app. Keep your reusable Docker configs, SQL queries, Redis locking recipes, and React hooks organized in one central place with full-text search, syntax highlighting, and 1-click Markdown cheat-sheet exports.

---

## 🚀 Key Features
- **🔍 Full-Text Search:** Search titles, descriptions, tags and code. Several words narrow the result.
- **🎨 Multi-Language Syntax Engine:** Highlight.js integration supporting JavaScript, TypeScript, SQL, YAML, Python, Bash, and JSON (loaded from a CDN).
- **📋 1-Click Clipboard Copy:** Effortlessly copy clean code directly to your clipboard with visual feedback.
- **📥 Markdown Cheat-Sheet Exporter:** Export your entire vault as a formatted `.md` document for team documentation or GitHub gists.
- **🏷️ Tag-Based Taxonomy:** Tag your snippets and search by tag (e.g., `#Distributed-Systems`, `#Docker`, `#PostgreSQL`).
- **💎 Obsidian Cyan Glass HUD:** Obsidian dark mode styling designed for low eye-strain during extended coding sessions.

---

## 🛠️ Tech Stack
- **Backend:** Node.js, Express.js
- **Frontend:** Vanilla JavaScript (ES6+), Highlight.js, CSS3 Glassmorphism
- **Typography:** *Plus Jakarta Sans* & *JetBrains Mono*

---

## 💻 Quickstart

```bash
# 1. Clone repository
git clone https://github.com/SahilRajput2266/CodeVault.git
cd CodeVault

# 2. Install dependencies
npm install

# 3. Launch server
npm start
```

Open **`http://localhost:3012`** in your browser. To keep the data somewhere else, set `DATA_FILE` to a path.

---

## 👤 Author
**Sahil Chauhan (Sahil Rajput)**  
- Website: [sahilchauhan.dev](https://www.sahilchauhan.dev)  
- GitHub: [@SahilRajput2266](https://github.com/SahilRajput2266)  
- Email: sahilrajput6244@gmail.com

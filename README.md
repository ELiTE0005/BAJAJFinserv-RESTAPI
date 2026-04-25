# BFHL Hierarchy Explorer

SRM Full Stack Engineering Challenge — Round 1  
**Stack:** Node.js · Express · React · Vite

---

## Project Structure

```
BajajFinservTask/
├── packages/
│   ├── api/                  Express REST API
│   │   ├── index.js          Server entry point (CORS, routes)
│   │   └── src/
│   │       └── processor.js  Core graph processing logic
│   └── frontend/             React + Vite SPA
│       ├── index.html
│       └── src/
│           ├── main.jsx
│           ├── App.jsx       Full UI — split-panel layout
│           └── index.css     Terminal theme (black + green)
└── package.json              npm workspaces root
```

---

## Getting Started

### Prerequisites
- Node.js v18+
- npm v8+

### Install all dependencies
```bash
npm install
```

### Run locally (two terminals)

```bash
# Terminal 1 - API on :3001
cd packages/api && npm start

# Terminal 2 - Frontend on :5173
cd packages/frontend && npm run dev
```

Open **http://localhost:5173** in your browser.  
The Vite dev server proxies `/bfhl` → `localhost:3001` automatically.

---

## API Reference

### `POST /bfhl`

**Request**
```json
{
  "data": ["A->B", "A->C", "B->D", "X->Y", "Y->Z", "Z->X"]
}
```

**Response**
```json
{
  "user_id": "rajbirbiswas_05032005",
  "email_id": "rb5641@srmist.edu.in",
  "college_roll_number": "RA2311047010110",
  "hierarchies": [
    {
      "root": "A",
      "tree": { "A": { "B": { "D": {} }, "C": {} } },
      "depth": 3
    },
    {
      "root": "X",
      "tree": {},
      "has_cycle": true
    }
  ],
  "invalid_entries": [],
  "duplicate_edges": [],
  "summary": {
    "total_trees": 1,
    "total_cycles": 1,
    "largest_tree_root": "A"
  }
}
```

### `GET /health`
Returns `{ "status": "ok" }`.

### `GET /`
Browser-friendly API info page.

---

## Processing Rules

| Rule | Behaviour |
|---|---|
| Valid edge format | `X->Y` — single uppercase letters only, no self-loops |
| Whitespace | Trimmed before validation |
| Self-loops (`A->A`) | Invalid |
| Duplicate edges | First occurrence used; subsequent ones go to `duplicate_edges` (deduplicated) |
| Multi-parent | First-encountered parent wins; later edges to same child are silently discarded |
| Cycle detection | DFS with path tracking; cyclic groups return `has_cycle: true, tree: {}` |
| Pure cycle root | Lexicographically smallest node in the group |
| Depth | Node count on longest root-to-leaf path |
| `largest_tree_root` | Deepest non-cyclic tree; lex-smallest root breaks ties |

---

## Frontend Features

- **Split-panel layout** — input + meta on the left, hierarchies + payload on the right; each panel scrolls independently
- **Two input modes** — `≡ text` (comma/newline edges) and `{ } json` (raw JSON body)
- **Animated tree visualiser** — nodes reveal with green glow, connector lines draw themselves
- **Cycle detection badges** — cyclic cards pulse red, non-cyclic cards pulse green
- **Response payload viewer** — syntax-highlighted JSON, open by default, with one-click copy
- **Terminal theme** — black + Matrix green, scanline overlay, monospace throughout

---

## Deployment

### API → [Render](https://render.com)

1. Push the repo to GitHub
2. New Web Service → connect repo
3. **Root directory:** `packages/api`
4. **Build command:** `npm install`
5. **Start command:** `node index.js`

### Frontend → [Vercel](https://vercel.com)

1. New Project → import repo
2. **Root directory:** `packages/frontend`
3. **Build command:** `npm run build`
4. **Output directory:** `dist`

5. Add environment variable:
   ```
   VITE_API_URL=https://bajajfinserv-restapi.onrender.com
   ```

---

## Submission Checklist

- [x] `POST /bfhl` returns correct response schema
- [x] CORS enabled
- [x] Responds in < 3 s for up to 50 nodes
- [x] Invalid entries, duplicates, cycles all handled
- [x] Frontend calls hosted API
- [x] Public GitHub repo

---

**Author:** Rajbir Biswas  - `RA2311047010110` - rb5641@srmist.edu.in - 05032005

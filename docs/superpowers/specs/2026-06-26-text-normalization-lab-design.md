# Text Normalization Lab — Design Spec
**Date:** 2026-06-26

## Overview
An interactive, browser-based lab for an NLP educational platform. Students type or paste text, toggle normalization steps on/off, and instantly see token-level changes visualized as color-coded chips across each pipeline stage.

## Architecture
**Option C — Flask API + React frontend**

```
normalization/
├── backend/
│   ├── app.py            # Flask API server
│   ├── normalizer.py     # NLP pipeline logic (NLTK)
│   └── requirements.txt
└── frontend/
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── components/
        │   ├── TextInput.jsx
        │   ├── PipelineControls.jsx
        │   ├── StepCard.jsx
        │   └── StatsBar.jsx
        └── index.css
```

## Backend (Flask)
- Single endpoint: `POST /normalize`
- Request body: `{ text: string, steps: string[] }` (ordered list of active step IDs)
- Response: `{ stages: [{ step, tokens: [{ text, status }] }], stats: { original, final, reduction } }`
- Each token has a `status`: `kept` | `removed` | `modified`
- CORS enabled for local dev (React dev server on :5173, Flask on :5000)
- Libraries: Flask, flask-cors, nltk, contractions

## Pipeline Steps (in order, all toggleable)
1. `lowercase` — lowercases all tokens
2. `remove_urls` — strips URLs and HTML tags
3. `expand_contractions` — `don't` → `do not`
4. `remove_numbers` — removes numeric tokens
5. `remove_punctuation` — strips punctuation characters
6. `tokenize` — splits into word tokens (NLTK word_tokenize)
7. `remove_stopwords` — filters NLTK English stopword list
8. `stem` — Porter Stemmer
9. `lemmatize` — WordNet Lemmatizer (NLTK)

## Frontend (React + Vite)
- **Color theme:** Purple/violet gradient (#6B5CE7 → #8B6FD4), white token chips on dark panels
- **Layout:**
  - Left panel: textarea for input + ordered list of toggle switches (one per step)
  - Right panel: pipeline visualization — one `StepCard` per active step showing token chips
  - Token chip colors: green border = kept, red + strikethrough = removed, yellow = modified
  - Bottom `StatsBar`: original count → final count, % reduction
- Live updates: `fetch` to `/normalize` on every text change or toggle (debounced 300ms)
- No drag-to-reorder (keep scope tight — steps always in fixed NLP order)

## Setup
- Backend: `pip install -r requirements.txt` + `python app.py`
- Frontend: `npm install` + `npm run dev`
- Students open `http://localhost:5173`

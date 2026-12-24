# Movies Hub

Find the film for tonight — a cinematic film discovery app with a draggable curved poster reel, instant title search (`/`), genre and rating filters, a browser-saved shortlist, and a detail sheet with synopsis and stats.

## Quick start

```bash
npm install
npm run dev
```

Out of the box, Movies Hub boots with a 12-film illustrated showcase archive so everything works without API keys.

## Live TMDB & Appwrite (optional)

Copy `.env.example` to `.env` and add your keys:

- `VITE_TMDB_API_KEY` — TMDB v4 Read Access Token (`Bearer`) for live popular films, title search, and genre filtering.
- `VITE_APPWRITE_PROJECT_ID`, `VITE_APPWRITE_DATABASE_ID`, `VITE_APPWRITE_COLLECTION_ID` — optional Appwrite collection for shared trending search counts.

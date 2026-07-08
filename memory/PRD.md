# Pixel Brain Memory — PRD

## Original problem statement
User provided a single-file HTML memory training app ("Pixel Brain Memory") with three modes: Practice, Sequence, Word Map. Requested a full rebuild as React + FastAPI + MongoDB, with:
- Practice direction selector (pair→word or word→pair)
- Timer in game modes
- Image upload per Word Map entry
- Shared state (no auth)
- Design agent chose the visual style

## Architecture
- **Frontend**: React 19 (react-router v7), Tailwind, sonner for toasts, lucide-react icons, custom brutalist/arcade theme (Space Grotesk + VT323 + IBM Plex Mono).
- **Backend**: FastAPI with `motor` async MongoDB driver, all routes under `/api`.
- **Storage**: MongoDB collections `mappings` (pair,word,image,updated_at) and `highscores` (mode,length,updated_at). Images stored as base64 data URLs.
- **Seeding**: 20 default peg-system mappings auto-seeded on startup if empty.

## User personas
- **Mnemonist / memory-athlete** practising the Major/Peg system.
- **Casual learner** building visual memory anchors.

## Core requirements (static)
- 3 modes accessible from home
- Practice: flip card, timer, score, accuracy, direction toggle
- Sequence: build growing chain, hide/reveal, recall via full-string input, persistent highscore
- Word Map: full CRUD on pairs, per-pair image upload/replace/clear, search
- Zero AI-slop aesthetic: hard borders, neon accents, VT323 arcade counters, CRT scanlines

## What's been implemented (2026-07-08)
- Backend endpoints: `GET/POST /api/mappings`, `PUT/DELETE /api/mappings/{pair}/image`, `DELETE /api/mappings/{pair}`, `GET /api/highscore/{mode}`, `POST /api/highscore`.
- Auto-seed 20 default mappings.
- Frontend pages: Home (hero + status card + mode grid + info tiles), Practice (direction toggle, timer, flip card, score/attempts/accuracy, skip/submit/next), Sequence (build/hide/reveal, chain preview dots, answer input, result banner, DB-backed highscore), Word Map (add form, search, grid of cards with image upload/replace/clear/delete).
- Shared brutalist theme (Neuromancer Arcade), CRT scanlines, grain, blinking cursors, 3D card flip, staggered entrances.
- Testing agent: 100% backend + 100% frontend pass on iteration 1.

## Prioritized backlog
### P1 (next)
- Store uploaded images out of the DB (e.g. GridFS or filesystem) — currently base64 in Mongo (fine <3MB but not ideal at scale).
- Difficulty levels for Sequence (auto-hide after N seconds).
- Export / import Word Map as JSON.

### P2 (future)
- Per-user accounts + per-user highscores.
- Practice deck subsets (only unmastered pairs).
- Daily streak / progress chart.
- Mobile PWA install.

## Next tasks
- Wait for user feedback and iterate.

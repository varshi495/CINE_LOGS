# CineLog — Discover. Watch. Rate. Review.

A dark-themed social film tracking, rating, and review web application built with React, Vite, Tailwind CSS, Lucide Icons, and Supabase (Postgres + Auth + Row Level Security), with optional TMDB and Gemini API integrations.

## Features

- **Home & Personalized Recommendations**: Hero banner, Trending Movies, Popular This Week, Featured Collections, Popular Reviews, and genre-weighted recommendations based on your watched/liked films.
- **Film Discovery & Search**: Filter films by title, director, cast, genre, decade, minimum rating, and sort order (`popular`, `rating`, `newest`, `oldest`), with optional live TMDB v3 catalog expansion.
- **Film Detail Pages**: Backdrop & poster view, toggleable YouTube trailer embed, cast & genre tags, half-star rating input, Watch/Like/Watchlist toggles, custom list assignment, rating histogram, and member reviews.
- **Social Activity Feed**: Browse community reviews (`Everyone` or `Friends`), like reviews, post replies, flag reviews, and follow/unfollow cinephiles.
- **User Profiles & Custom Lists**: Editable bio, favorite films showcase, and tabs for Watched films, Reviews, Watchlist, and user-created Custom Lists.
- **Stats Dashboard**: Visual analytics covering total films watched, hours logged, reviews written, distinct directors, top genres, most-watched directors, and release eras.
- **CineBot AI Assistant**: Slide-over recommendation drawer with quick prompts, clickable poster cards, Gemini API support, and an offline keyword-based fallback.

## Project Structure

```text
├── index.html
├── package.json
├── vite.config.js
├── cinelog_discover_watch_rate_review (1).tsx   # Original single-file source
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── lib/
    │   └── supabase.js                         # Supabase JS client initialization
    ├── services/
    │   └── cinelogApi.js                       # Supabase queries, mutations & profile sync
    ├── data/
    │   └── seedData.js                         # Fallback curated movies, collections, users & reviews
    ├── components/
    │   ├── AiMovieAssistant.jsx
    │   ├── AuthModal.jsx
    │   ├── CineLogLogo.jsx
    │   ├── LogMovieModal.jsx
    │   ├── MoviePosterCard.jsx
    │   ├── ReviewCard.jsx
    │   ├── StarRating.jsx
    │   └── UserNavDropdown.jsx
    └── pages/
        ├── DiscoveryPage.jsx
        ├── HomePage.jsx
        ├── MovieDetailPage.jsx
        ├── SocialFeedPage.jsx
        ├── StatsDashboardPage.jsx
        └── UserProfilePage.jsx
```

## Getting Started

### Prerequisites

- Node.js (v18+ recommended) and npm

### 1. Install Dependencies

```bash
npm install
```

### 2. Start the Development Server

```bash
npm run dev
```

Vite will start the local development server and print the URL (by default `http://localhost:5173/`).

To specify a custom port or expose the server on your local network:

```bash
npm run dev -- --port 5173 --host
```

Press `Ctrl + C` in the terminal to stop the server.

### 3. Production Build & Preview Server

Build the optimized bundle into `dist/` and serve it locally with Vite's preview server:

```bash
npm run build
npm run preview
```

## Supabase & Optional Configuration

CineLog is wired to Supabase for Postgres persistence and authentication (`src/lib/supabase.js` and `src/services/cinelogApi.js`). Configure the environment variables below in `.env.local` (already gitignored):

- `VITE_SUPABASE_URL`: Your Supabase project URL (e.g. `https://<project-ref>.supabase.co`)
- `VITE_SUPABASE_PUBLISHABLE_KEY`: Your Supabase publishable key (`sb_publishable_...`)
- `VITE_GEMINI_API_KEY`: Optional Google Gemini API key for live CineBot AI responses (falls back to local recommendations when unset)
- **TMDB API Key**: Can be entered directly in the in-app **TMDB & API Settings** modal to expand search results dynamically.

### Database Schema (Supabase)

Applied via Supabase MCP migration `cinelog_schema`:

- `public.movies` & `public.collections` — Film catalog and curated editorial collections (public read; authenticated TMDB additions)
- `public.profiles` & `public.follows` — Cinephile profiles and follower graph
- `public.user_movie_logs` — Per-user watched, liked, watchlist, and half-star ratings
- `public.custom_lists` & `public.custom_list_items` — User-created film lists
- `public.reviews`, `public.review_likes`, `public.review_comments`, `public.review_reports` — Community reviews, likes, comments, and moderation flags

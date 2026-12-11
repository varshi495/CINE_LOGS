# CineLog — Discover. Watch. Rate. Review.

A dark-themed social film tracking, rating, and review web application built with React, Vite, Tailwind CSS, Lucide Icons, and optional Firebase, TMDB, and Gemini API integrations.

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
    ├── firebase/
    │   └── config.js                           # Firebase Auth & Firestore setup (with offline fallback)
    ├── data/
    │   └── seedData.js                         # Curated movies, collections, seed users & reviews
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

### Installation & Development

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (by default `http://localhost:5173/`).

### Production Build

```bash
npm run build
npm run preview
```

## Optional Configuration

CineLog works out of the box in offline/demo mode using in-memory React state and the built-in catalog. To enable cloud persistence or live AI/catalog lookups, set the following environment variables in a `.env.local` file (not committed to git):

- `VITE_FIREBASE_CONFIG`: JSON string of your Firebase web app config (`apiKey`, `authDomain`, `projectId`, etc.)
- `VITE_APP_ID`: Optional Firestore namespace ID (defaults to `cinelog-default-app`)
- `VITE_GEMINI_API_KEY`: Optional Google Gemini API key for live CineBot AI responses (falls back to local recommendations when unset)
- **TMDB API Key**: Can be entered directly in the in-app **TMDB & API Settings** modal to expand search results dynamically.

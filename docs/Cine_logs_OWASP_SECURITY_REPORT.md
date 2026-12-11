# CineLog — OWASP Security Analysis Report

**Standards:** OWASP Top 10:2025 & OWASP Application Security Verification Standard (ASVS) 5.0.0  
**Project Name:** CineLog (`cinelog`)  
**Repository:** `d:\CINE_LOGS`  
**Live Deployment:** `https://cinelogs.vercel.app` (Vercel)  
**Database & Auth Backend:** Supabase Project `jhzmsmlbovlxnotkzkak` (PostgreSQL 17.12)  
**Assessment Date:** December 11, 2026  

---

## 1. Executive Summary

This report presents a comprehensive, evidence-based security assessment of the **CineLog** web application evaluated against **OWASP Top 10:2025** and **OWASP ASVS 5.0.0** (Chapters V1–V17). The assessment combines static source-code inspection, configuration and dependency auditing, and live read-only inspection of PostgreSQL Row Level Security (RLS) policies, database constraints, Supabase Security Advisors, and Supabase Auth provider configuration.

### Overall Security Posture: **Moderate (6.8 / 10 — Prototype / Beta Ready)**

CineLog demonstrates strong foundational controls in **database access isolation**, **SQL/XSS injection resistance**, **dependency hygiene**, and **OAuth/PKCE authentication**:
- All 11 CineLog PostgreSQL tables in `public` enforce Row Level Security (RLS) using `(select auth.uid())` ownership predicates, with explicit `USING` and `WITH CHECK` clauses on updates.
- `npm audit` reports **0 known vulnerabilities** across all 169 installed packages (18 production, 152 dev).
- Static scanning across `src/` and `index.html` reveals zero unsafe DOM sinks (`dangerouslySetInnerHTML`, `innerHTML`, `eval`) and parameterized PostgREST database queries via `@supabase/supabase-js`.

However, **9 security weaknesses** (1 High, 5 Medium, 3 Low) must be addressed before full production deployment:
1. **High Risk:** Browser-side handling of `VITE_GEMINI_API_KEY` and user-entered TMDB API keys (`F-01`) exposes third-party API credentials if configured in client environment variables.
2. **Medium Risks:** Missing Content-Security-Policy (CSP) and HSTS headers (`F-02`), disabled leaked-password protection in Supabase Auth (`F-03`), public RPC execution on `public.rls_auto_enable()` (`F-04`), missing length `CHECK` constraints and rate limits on user-generated content (`F-05`), and incomplete rollback/error surfacing on profile and custom-list mutations (`F-06`).
3. **Low Risks:** Unvalidated optional `avatarUrl` scheme (`F-07`), lack of application-level security logging/moderation UI (`F-08`), and an offline demo login fallback if Supabase env vars are omitted (`F-09`).

> **Scope & Accuracy Note:** While the project brief references Next.js 16, TypeScript, and Supabase Storage, inspection of the actual repository shows a **React 19 + Vite 6 single-page application (JSX/JS)** without Next.js server routes, TypeScript compilation config, or Supabase Storage buckets (`storage.buckets` contains 0 rows). In accordance with strict evidence-based reporting, absent components are explicitly marked **Not Implemented / Not Applicable** or **Unverified** rather than assumed.

---

## 2. Project Overview & Observed Architecture

### 2.1 Actual Technology Stack Observed

| Layer | Requested Template Stack | Actual Observed Implementation | Evidence |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | Next.js 16 | **React 19.0.0** + **Vite 6.2.0** (Client SPA) | `package.json` L11–L22, `vite.config.js` |
| **Language** | TypeScript | **JavaScript / JSX** (`src/**/*.jsx`, `src/**/*.js`) | `src/App.jsx`, `src/main.jsx` *(legacy `.tsx` prototype in root unused by build)* |
| **Styling** | Tailwind CSS | **Tailwind CSS v4.1.0** (`@tailwindcss/vite`) | `package.json` L18–L20, `src/index.css` |
| **Backend / API Routes** | Next.js API Routes | **None** (Direct client-to-Supabase PostgREST & Auth) | No `pages/api` or `app/api` directories |
| **Database** | PostgreSQL (Supabase) | **PostgreSQL 17.12** (`jhzmsmlbovlxnotkzkak`) | `public` schema with 11 CineLog tables |
| **Authentication** | Supabase Auth | **Supabase Auth** (Email/Password + Google OAuth PKCE) | `src/lib/supabase.js`, `src/components/AuthModal.jsx` |
| **File Storage** | Supabase Storage | **Not Implemented** (`0` storage buckets; external URL avatars only) | `storage.buckets` query returned `[]` |
| **Hosting** | Vercel | **Vercel** (`cinelogs.vercel.app`, SPA rewrite + basic headers) | `vercel.json` |

### 2.2 Application Modules Inspected

- **Entry & Build Config:** `index.html`, `package.json`, `package-lock.json`, `vite.config.js`, `vercel.json`, `.gitignore`, `.vercelignore`, `.env.local` (verified presence of config keys without exposing secrets).
- **Supabase Client & Data Layer:** `src/lib/supabase.js`, `src/services/cinelogApi.js`.
- **Root Application & Routing:** `src/App.jsx` (state-based routing, auth session synchronization, TMDB lookup, mutation handlers, modal orchestration).
- **Components & Pages:** `src/components/AuthModal.jsx`, `src/components/LogMovieModal.jsx`, `src/components/AiMovieAssistant.jsx`, `src/components/ReviewCard.jsx`, `src/components/MoviePosterCard.jsx`, `src/components/UserNavDropdown.jsx`, `src/components/StarRating.jsx`, `src/components/CineLogLogo.jsx`, `src/pages/*.jsx`.

---

## 3. Assessment Methodology

1. **Repository & Dependency Inventory:** Enumerated all tracked and local project files; ran `npm audit --json` to detect vulnerable packages.
2. **Static Security Code Review:** Audited React components, client API wrappers, URL/iframe rendering, auth flows, error handling, and secret references across `src/` and `index.html`.
3. **Configuration & Hosting Review:** Reviewed `vercel.json`, `index.html`, `.gitignore`, and `.vercelignore` for HTTP security headers, secret exclusion, and deployment exposure.
4. **Live Supabase Database & Auth Inspection (Read-Only):**
   - Queried `pg_tables`, `pg_policies`, `pg_constraint`, and `storage.buckets` via read-only SQL.
   - Executed Supabase Security Advisors (`get_advisors` with `type: "security"`).
   - Inspected public Auth provider settings via `/auth/v1/settings`.
5. **Control Classification:** Every requirement was classified as **Pass**, **Partial**, **Fail**, **Not Applicable**, or **Unverified** based strictly on observable evidence.

---

## 4. OWASP Top 10:2025 Analysis

| ID | Category (2025) | Status | Assessment Summary |
| :--- | :--- | :--- | :--- |
| **A01:2025** | **Broken Access Control** | **Partial (Strong Core)** | RLS is enabled and enforced on all 11 CineLog tables using `(select auth.uid())`. Private tables (`user_movie_logs`, `custom_lists`, `custom_list_items`, `review_reports`) isolate data to the owner. However, `public.rls_auto_enable()` is callable by `anon`/`authenticated` (`F-04`), and `avatarUrl` lacks `https://` URL validation (`F-07`). No server-side SSRF surface exists. |
| **A02:2025** | **Security Misconfiguration** | **Partial** | Secret keys are absent from client code (`sb_publishable_...` only), and `.env.local` / `client_secret_*.json` are excluded in `.gitignore` and `.vercelignore`. However, `vercel.json` lacks CSP and HSTS headers (`F-02`), `public.rls_auto_enable()` is exposed (`F-04`), and `client_secret_*.json` remains on the developer's disk (`F-07`). |
| **A03:2025** | **Software Supply Chain Failures** | **Pass** | `npm audit --json` found **0 vulnerabilities** (`0` critical, `0` high, `0` moderate, `0` low) across 169 dependencies, with exact versions locked in `package-lock.json`. Third-party Google Fonts and TMDB/Dicebear/YouTube assets are loaded without CSP/SRI restrictions (noted under `F-02`). |
| **A04:2025** | **Cryptographic Failures** | **Partial** | Data in transit uses HTTPS (Vercel & Supabase), passwords are hashed by Supabase Auth, and OAuth uses PKCE (`flowType: 'pkce'`). However, configuring `VITE_GEMINI_API_KEY` embeds the secret in public browser JS (`F-01`), and `tmdbApiKey` is sent via browser query strings. |
| **A05:2025** | **Injection** | **Pass (Minor Gap)** | Zero `dangerouslySetInnerHTML`, `innerHTML`, `eval()`, or `new Function()` calls exist in `src/` or `index.html`. React escapes all user-generated text. All Postgres queries use parameterized `@supabase/supabase-js` builders. Minor gap: unvalidated `avatarUrl` scheme (`F-07`). |
| **A06:2025** | **Insecure Design** | **Partial** | Mutating actions require authentication (`requireAuth`), self-follows are prevented (`follows_no_self_follow`), and ratings enforce `CHECK` constraints (`0.5–5.0` / `0–5`). Missing: text length `CHECK` constraints, per-user rate limiting, and server-side validation of `tmdb_%` movie inserts (`F-05`). |
| **A07:2025** | **Authentication Failures** | **Partial** | Uses Supabase Auth with email confirmation enabled (`mailer_autoconfirm: false`), password reset, and Google OAuth PKCE. Gaps: HaveIBeenPwned leaked-password protection is disabled (`F-03`), client password minimum is only 6 chars (`F-03`), and an offline demo login fallback exists when `supabase === null` (`F-09`). |
| **A08:2025** | **Software or Data Integrity Failures** | **Partial** | Database schema enforces foreign keys, `UNIQUE` constraints, and `CHECK` bounds; `package-lock.json` locks dependencies. Gap: Profile and custom-list optimistic UI mutations in `App.jsx` do not roll back on DB failure (`F-06`), and catalog `movies.rating` is static rather than aggregated from verified reviews. |
| **A09:2025** | **Security Logging & Alerting Failures** | **Weak** | Supabase captures platform `auth_logs`, `edge_logs`, and `postgres_logs`, but the application has no custom security event logging, alerting rules, or moderator dashboard to review flagged items in `public.review_reports` (`F-08`). |
| **A10:2025** | **Mishandling of Exceptional Conditions** | **Partial** | OAuth redirect errors, missing Supabase configuration, and CineBot API failures fail gracefully without crashing. Core review/watch mutations roll back on failure, but profile/list mutations still display false success toasts on DB errors (`F-06`). |

---

## 5. OWASP ASVS 5.0.0 Verification

OWASP ASVS 5.0.0 organizes verification into 17 chapters (`V1`–`V17`). The table below maps CineLog's actual state against each chapter.

| ASVS 5.0.0 Chapter | Status | Verification Evidence & Notes |
| :--- | :--- | :--- |
| **V1: Encoding and Sanitization** | **Pass (Partial on URLs)** | React JSX auto-escapes output; zero `dangerouslySetInnerHTML`/`innerHTML` found; `encodeURIComponent` used on TMDB requests (`App.jsx` L229). `avatarUrl` lacks `https://` scheme validation (`F-07`). |
| **V2: Validation and Business Logic** | **Partial** | DB enforces `rating` ranges and `follows_no_self_follow`, and `AuthModal.jsx` normalizes handles (`L57–L61`). Missing length bounds and anti-automation/rate limits (`F-05`). |
| **V3: Web Frontend Security** | **Partial** | `vercel.json` includes `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`. Missing `Content-Security-Policy` and `Permissions-Policy` (`F-02`). |
| **V4: API and Web Service** | **Partial / N/A** | No custom REST/GraphQL/WebSocket backend routes exist. Data API relies on Supabase PostgREST (`https://jhzmsmlbovlxnotkzkak.supabase.co/rest/v1/*`) with RLS. |
| **V5: File Handling** | **Not Applicable** | No file upload endpoints or Supabase Storage buckets exist (`storage.buckets` is empty). *Unverified for future uploads.* |
| **V6: Authentication** | **Partial** | Supabase Auth enforces email verification (`mailer_autoconfirm: false`) and password reset (`AuthModal.jsx` L33). Leaked-password protection is disabled (`F-03`), min password length is 6 (`F-03`), MFA is unconfigured/unverified, and offline fallback exists (`F-09`). |
| **V7: Session Management** | **Pass (Client SPA)** | Supabase JS manages JWT refresh (`autoRefreshToken: true`) and sign-out (`supabase.auth.signOut()`). Session tokens reside in browser `localStorage` (standard for client SPA, susceptible if XSS occurs—mitigated by React escaping + adding CSP). |
| **V8: Authorization** | **Pass (Minor Gap)** | RLS enabled on all 11 CineLog tables; `user_movie_logs`, `custom_lists`, `custom_list_items`, and `review_reports` enforce owner-only access via `(select auth.uid())`. `public.rls_auto_enable()` RPC exposure (`F-04`) needs revocation. |
| **V9: Self-contained Tokens** | **Pass (Delegated)** | JWT verification and signature validation are handled server-side by Supabase PostgREST/Auth; app never trusts decoded JWT `user_metadata` for RLS authorization. |
| **V10: OAuth and OIDC** | **Pass** | Google OAuth uses Authorization Code + **PKCE** (`flowType: 'pkce'`, `detectSessionInUrl: true`), explicit `redirectTo: window.location.origin` validated against Supabase `uri_allow_list`, and cleans `?code=`/`?error=` from URL (`App.jsx` L180–L191). |
| **V11: Cryptography** | **Pass (Delegated)** | Cryptographic hashing, TLS, and PKCE S256 challenges are delegated to Supabase Auth and browser Web Crypto API. No custom crypto implemented. |
| **V12: Secure Communication** | **Partial** | Vercel and Supabase enforce HTTPS; external API calls use `https://`. HSTS (`Strict-Transport-Security`) is not explicitly set in `vercel.json` (`F-02`). |
| **V13: Configuration** | **Partial** | `.gitignore` and `.vercelignore` block `.env.local` and `client_secret_*.json`. `VITE_GEMINI_API_KEY` pattern risks client bundle secret exposure (`F-01`); `public.rls_auto_enable()` is exposed (`F-04`); `client_secret_*.json` sits locally (`F-07`). |
| **V14: Data Protection** | **Pass (Minor Gap)** | `public.profiles` excludes user email addresses; private logs/watchlists require authenticated ownership. Client-held `VITE_GEMINI_API_KEY` / `tmdbApiKey` are exposed to the browser if used (`F-01`). |
| **V15: Secure Coding and Architecture** | **Pass** | Modular service layer (`cinelogApi.js`), 0 npm vulnerabilities, lockfile committed, no `eval()` or unsafe deserialization. |
| **V16: Security Logging and Error Handling** | **Partial** | OAuth errors and core review/log failures surface toasts and roll back state. Profile/list mutations fail silently in UI (`F-06`), and no custom security audit logging/alerting exists (`F-08`). |
| **V17: WebRTC** | **Not Applicable** | No WebRTC functionality exists in the application. |

---

## 6. Vulnerability & Weakness Assessment

### Finding F-01 — Client-Side Exposure Risk for Gemini & TMDB API Keys
- **Severity:** **High**
- **OWASP Top 10:2025:** `A04:2025 – Cryptographic Failures` / `A02:2025 – Security Misconfiguration`
- **OWASP ASVS 5.0.0:** `v5.0.0-13.3.1` (Secret Management), `v5.0.0-14.2` (Client-Side Data Protection)
- **Affected Files & Lines:**
  - `src/components/AiMovieAssistant.jsx` — Lines `48–50`, `68–72`
  - `src/App.jsx` — Lines `92`, `225–231`
- **Evidence:**
  - In `AiMovieAssistant.jsx` (L48–L50), `import.meta.env?.VITE_GEMINI_API_KEY` is read in client-side React code and appended directly to the Gemini endpoint URL (`?key=${apiKey}`). Because Vite bundles all `VITE_*` variables into static browser JavaScript, setting `VITE_GEMINI_API_KEY` exposes the key to any visitor inspecting network traffic or bundle assets.
  - In `App.jsx` (L229), user-provided `tmdbApiKey` is sent in the URL query string (`?api_key=...`) from the browser, which exposes it in browser history/network logs. *(Note: `VITE_GEMINI_API_KEY` is not set in `.env.local`, so no key is currently leaked in production, but the pattern itself is insecure if enabled.)*
- **Recommended Security Improvement:**
  - Create a **Supabase Edge Function** (e.g., `cinebot-recommend` and `tmdb-search`) to store `GEMINI_API_KEY` and `TMDB_API_KEY` as server-side secrets (`supabase secrets set`), verify the caller's Supabase JWT, and proxy requests without exposing keys to the browser.

---

### Finding F-02 — Missing Content-Security-Policy (CSP) and HSTS Headers
- **Severity:** **Medium**
- **OWASP Top 10:2025:** `A02:2025 – Security Misconfiguration`
- **OWASP ASVS 5.0.0:** `v5.0.0-3.4.1`, `v5.0.0-3.4.3` (Browser Security Headers), `v5.0.0-12.2`
- **Affected Files & Lines:**
  - `vercel.json` — Lines `9–18`
  - `index.html` — Lines `1–21`
- **Evidence:**
  - `vercel.json` defines `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, and `Referrer-Policy: strict-origin-when-cross-origin`, but omits `Content-Security-Policy`, `Strict-Transport-Security`, and `Permissions-Policy`.
  - Without CSP, any future XSS or third-party script injection has unrestricted access to `localStorage` (where Supabase stores auth JWTs) and outbound `fetch` destinations.
- **Recommended Security Improvement:**
  - Add `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` and a restrictive `Content-Security-Policy` in `vercel.json` allowing only `'self'`, `https://*.supabase.co`, `https://image.tmdb.org`, `https://api.dicebear.com`, `https://www.youtube.com`, and `https://fonts.googleapis.com` / `https://fonts.gstatic.com`.

---

### Finding F-03 — Leaked Password Protection Disabled & Weak Minimum Password Policy
- **Severity:** **Medium**
- **OWASP Top 10:2025:** `A07:2025 – Authentication Failures`
- **OWASP ASVS 5.0.0:** `v5.0.0-6.2.1`, `v5.0.0-6.2.4` (Password Security & Breached Passwords)
- **Affected Files & Lines / Config:**
  - Supabase Auth configuration (`jhzmsmlbovlxnotkzkak`)
  - `src/components/AuthModal.jsx` — Line `66`
- **Evidence:**
  - Live `get_advisors(type: "security")` returned `WARN` (`auth_leaked_password_protection`): *"Leaked password protection is currently disabled."*
  - `AuthModal.jsx` line `66` checks `if (password.length < 6)`, which permits short 6-character passwords below the ASVS 5.0 minimum recommendation (at least 8–12+ characters).
- **Recommended Security Improvement:**
  - Enable **Leaked Password Protection** (HaveIBeenPwned integration) in Supabase Dashboard → Authentication → Providers / Attack Protection, and increase minimum password length to at least 8–12 characters both in Supabase Auth and `AuthModal.jsx`.

---

### Finding F-04 — Public RPC Execution Permitted on `SECURITY DEFINER` Function `public.rls_auto_enable()`
- **Severity:** **Medium**
- **OWASP Top 10:2025:** `A01:2025 – Broken Access Control` / `A02:2025 – Security Misconfiguration`
- **OWASP ASVS 5.0.0:** `v5.0.0-8.1.1`, `v5.0.0-13.4` (Least Privilege & API Surface Minimization)
- **Affected Resource:**
  - PostgreSQL function `public.rls_auto_enable()` in Supabase project `jhzmsmlbovlxnotkzkak`
- **Evidence:**
  - `get_advisors(type: "security")` reported two `WARN` findings:
    - `anon_security_definer_function_executable`: Function `public.rls_auto_enable()` can be executed by `anon` via `/rest/v1/rpc/rls_auto_enable`.
    - `authenticated_security_definer_function_executable`: Function `public.rls_auto_enable()` can be executed by `authenticated` via `/rest/v1/rpc/rls_auto_enable`.
- **Recommended Security Improvement:**
  - Revoke direct RPC execution from public API roles:
    ```sql
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
    ```

---

### Finding F-05 — Unbounded User-Generated Text & Missing Rate Limiting
- **Severity:** **Medium**
- **OWASP Top 10:2025:** `A06:2025 – Insecure Design` / `A05:2025 – Injection`
- **OWASP ASVS 5.0.0:** `v5.0.0-2.2.1`, `v5.0.0-2.4.1` (Input Validation & Anti-Automation)
- **Affected Files & Resources:**
  - Database tables: `public.reviews`, `public.review_comments`, `public.custom_lists`, `public.profiles`, `public.movies`
  - `src/components/LogMovieModal.jsx` — Lines `96–103`
  - `src/components/ReviewCard.jsx` — Lines `129–135`
  - `src/pages/UserProfilePage.jsx` — Lines `70–76`, `220–234`
- **Evidence:**
  - Live `pg_constraint` inspection confirmed `0` `CHECK` constraints on `profiles`, `custom_lists`, `review_comments`, and `movies`. Only `reviews` (`rating`), `user_movie_logs` (`rating`), and `follows` (`follows_no_self_follow`) have `CHECK` constraints.
  - None of the text fields (`reviews.body`, `review_comments.body`, `custom_lists.title`, `profiles.bio`) enforce length limits in SQL or React (`maxLength`), allowing oversized payloads or storage/UI abuse.
  - Policy `movies_tmdb_insert` permits any authenticated user to insert arbitrary `tmdb_%` rows into `public.movies` without server-side TMDB verification or rate limiting.
- **Recommended Security Improvement:**
  - Add PostgreSQL `CHECK (char_length(...) <= N)` constraints (e.g., 5,000 chars for `reviews.body`, 1,000 chars for `review_comments.body`, 300 chars for `profiles.bio`, 100 chars for list titles) and add application/edge rate limiting.

---

### Finding F-06 — Optimistic UI Updates Masking Persistence Failures on Profile & Custom Lists
- **Severity:** **Medium**
- **OWASP Top 10:2025:** `A10:2025 – Mishandling of Exceptional Conditions` / `A08:2025 – Software or Data Integrity Failures`
- **OWASP ASVS 5.0.0:** `v5.0.0-16.5.1` (Safe Error Handling & State Consistency)
- **Affected Files & Lines:**
  - `src/App.jsx` — Lines `911–921` (`onAddToCustomList`), `944–983` & `1063–1103` (`onUpdateProfile`, `onCreateList`, `onDeleteList`)
- **Evidence:**
  - While `publishReview`, `toggleWatched`, `toggleLikeMovie`, `rateMovie`, `toggleWatchlist`, `toggleLikeReview`, `addCommentToReview`, `reportReview`, and `toggleFollowUser` roll back state and show error toasts when Supabase fails, the profile and custom-list handlers immediately call `showToast("Profile updated")` / `showToast("Custom list created")` / `showToast("List removed")` / `showToast("Added film to custom list")` and only log errors with `console.warn`, leaving the UI out of sync with the database on failure.
- **Recommended Security Improvement:**
  - Await Supabase persistence before displaying success toasts, roll back optimistic state inside the `catch` block, and display an `error`-type toast consistently.

---

### Finding F-07 — Unvalidated External Avatar URL Scheme & Local OAuth Secret File on Disk
- **Severity:** **Low**
- **OWASP Top 10:2025:** `A02:2025 – Security Misconfiguration` / `A05:2025 – Injection`
- **OWASP ASVS 5.0.0:** `v5.0.0-1.2`, `v5.0.0-13.3`
- **Affected Files & Lines:**
  - `src/components/AuthModal.jsx` — Lines `347–353`
  - `src/services/cinelogApi.js` — Lines `204–207`
  - Local root file: `client_secret_261485487420-nsfus15ql5im9o123jj5gjbv7md9n0dc.apps.googleusercontent.com.json` (excluded from Git via `.gitignore` L18 and Vercel via `.vercelignore` L6)
- **Evidence:**
  - `AuthModal.jsx` accepts any `url` string for `avatarUrl` without restricting the protocol to `https://`, and `profiles.avatar` has no database `CHECK` constraint.
  - The Google OAuth JSON credential file remains in the local workspace root on disk. Although ignored by Git and Vercel, retaining client secret files in the repository directory increases accidental exposure risk.
- **Recommended Security Improvement:**
  - Enforce `https://` URL validation in both `AuthModal.jsx` and PostgreSQL (`CHECK (avatar = '' OR avatar ~ '^https://')`), and delete the local `client_secret_*.json` file from disk once verified in Supabase Auth.

---

### Finding F-08 — Missing Application Security Logging, Alerting, and Moderation Queue
- **Severity:** **Low**
- **OWASP Top 10:2025:** `A09:2025 – Security Logging & Alerting Failures`
- **OWASP ASVS 5.0.0:** `v5.0.0-16.1`, `v5.0.0-16.3` (Security Events & Alerting)
- **Affected Files & Lines:**
  - `src/App.jsx` — Lines `130–131`, `171`
  - `src/services/cinelogApi.js` — Lines `382–388`
- **Evidence:**
  - Failed operations log only to browser `console.warn`. No alerts are configured for repeated authentication failures, `403` RLS violations, or spikes in `review_reports`. Users can flag reviews (`public.review_reports`), but there is no moderator role (`app_metadata`) or UI to inspect or resolve flagged reviews.
- **Recommended Security Improvement:**
  - Configure Supabase log alerts for auth anomalies and `403` spikes, and implement an admin/moderator workflow backed by `auth.jwt() -> 'app_metadata'` (never `user_metadata`).

---

### Finding F-09 — Permissive Offline Demo Fallback in `AuthModal`
- **Severity:** **Low**
- **OWASP Top 10:2025:** `A07:2025 – Authentication Failures`
- **OWASP ASVS 5.0.0:** `v5.0.0-6.1`, `v5.0.0-6.3`
- **Affected Files & Lines:**
  - `src/components/AuthModal.jsx` — Lines `77–92`, `129–145`
- **Evidence:**
  - If `supabase` is `null` (when `VITE_SUPABASE_URL` or `VITE_SUPABASE_PUBLISHABLE_KEY` is missing), `AuthModal.jsx` creates an unauthenticated in-memory `localProfile` on any email/password submission. *(Not active in the current build where `.env.local` and Vercel env vars are configured, but weakens fail-closed behavior if misconfigured.)*
- **Recommended Security Improvement:**
  - Gate the offline demo fallback behind `import.meta.env.DEV` so production builds fail closed with a clear configuration error if Supabase credentials are missing.

---

## 7. Security Scorecard

### 7.1 Vulnerability Summary by Severity

| Severity | Count | Finding IDs |
| :--- | :---: | :--- |
| **Critical** | 0 | — |
| **High** | 1 | `F-01` |
| **Medium** | 5 | `F-02`, `F-03`, `F-04`, `F-05`, `F-06` |
| **Low** | 3 | `F-07`, `F-08`, `F-09` |
| **Total** | **9** | — |

### 7.2 Domain Security Scorecard

| Security Domain | Score (out of 10) | Rating | Key Justification |
| :--- | :---: | :---: | :--- |
| **Access Control & RLS (A01 / V8)** | 8.5 | Strong | RLS enabled on all 11 tables with `(select auth.uid())` owner isolation; minor RPC exposure (`F-04`). |
| **Authentication & OAuth (A07 / V6, V10)** | 7.5 | Good | Email confirmation + Google OAuth PKCE working; needs leaked-password protection & stronger min length (`F-03`). |
| **Injection & Input Validation (A05 / V1, V2)** | 7.5 | Good | Parameterized PostgREST + React escaping; lacks DB text length bounds & rate limits (`F-05`). |
| **Secrets & Data Protection (A04 / V13, V14)** | 5.5 | Moderate | Publishable key only for Supabase, `.gitignore`/`.vercelignore` set; `VITE_GEMINI_API_KEY` pattern risks client exposure (`F-01`). |
| **Configuration & Headers (A02 / V3, V12)** | 6.0 | Moderate | Basic Vercel headers present; missing CSP & HSTS (`F-02`), local secret file on disk (`F-07`). |
| **Supply Chain & Dependencies (A03 / V15)** | 9.5 | Strong | `npm audit` shows 0 vulnerabilities; `package-lock.json` committed. |
| **Logging & Error Handling (A09, A10 / V16)** | 5.5 | Moderate | Core diary/review rollbacks work; profile/list rollbacks incomplete (`F-06`), no security alerting (`F-08`). |
| **Overall Composite Score** | **6.8 / 10** | **Moderate** | Suitable for academic/beta release; apply Priority 1–2 fixes before public production scale. |

---

## 8. Prioritized Remediation Roadmap

### Immediate (Before Wide Public Launch)
1. **Enable Leaked Password Protection** in Supabase Auth (`F-03`) and raise password minimum length to `>= 8` characters.
2. **Revoke public RPC `EXECUTE` on `public.rls_auto_enable()`** (`F-04`).
3. **Delete local `client_secret_*.json`** from the workspace directory (`F-07`).
4. **Fix rollback & error toasts** for `onUpdateProfile`, `onCreateList`, `onDeleteList`, and `onAddToCustomList` in `src/App.jsx` (`F-06`).

### Short-Term (Next Sprint)
5. **Move Gemini AI and TMDB calls to Supabase Edge Functions** (`F-01`) so API secrets never enter client JavaScript.
6. **Add CSP and HSTS headers** to `vercel.json` (`F-02`).
7. **Add SQL `CHECK (char_length(...) <= N)` constraints** and `https://` URL checks (`F-05`, `F-07`).
8. **Restrict `AuthModal` offline fallback** to `import.meta.env.DEV` (`F-09`).

### Long-Term (Production Hardening)
9. **Implement Rate Limiting & Moderation Workflow** (`F-05`, `F-08`): add API rate limiting, automated log alerting for auth/RLS errors, and a moderator view for `public.review_reports` using `app_metadata` roles.

---

## 9. Unverified & Non-Applicable Controls Log

In accordance with strict factual verification rules, the following areas were **not verified** or marked **Not Applicable** because they do not exist in the current codebase:
- **Next.js 16 SSR / Server Actions / API Routes:** Not present in project (application is a Vite React SPA).
- **TypeScript Strict Type Safety:** No `tsconfig.json` or typed source modules in `src/` (`package.json` uses plain `.js`/`.jsx`).
- **Supabase Storage Upload Controls (ASVS V5):** No storage buckets or file upload endpoints exist (`storage.buckets` returned 0 rows).
- **Dynamic Penetration / Fuzz Testing & Live Browser Auth Exploitation:** Not executed against production (`cinelogs.vercel.app`) to avoid destructive or unauthorized testing; findings are grounded in static analysis, dependency audit, and read-only Supabase inspection.
- **MFA & Session Timeout Policies:** Multi-factor authentication is not implemented in `AuthModal.jsx`, and Supabase token expiry intervals were not modified or tested via live brute-force runs.

---

## 10. Conclusion

The **CineLog** application establishes a solid security foundation through PostgreSQL Row Level Security across all 11 application tables, parameterized Supabase Data API queries, PKCE-based Google OAuth, and a clean dependency tree with zero known npm vulnerabilities. Because the project is currently implemented as a client-side React + Vite SPA rather than a server-rendered Next.js backend, the primary architectural risk centers on client-side third-party API key handling (`F-01`), missing browser CSP/HSTS headers (`F-02`), and server-side input bounds (`F-05`). Addressing the immediate and short-term recommendations in Section 8 will raise the application's posture from **Moderate (Beta)** to **Production-Ready** alignment with **OWASP Top 10:2025** and **OWASP ASVS 5.0.0**.

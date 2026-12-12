import React, { useState, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  Search,
  X,
  Sparkles,
  Plus,
  Menu,
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
  Home,
  Compass,
  Activity,
  Dices
} from 'lucide-react';
import { supabase } from './lib/supabase.js';
import {
  fetchPublicData,
  fetchUserPrivateState,
  ensureUserProfile,
  updateProfileRow,
  upsertMovieLog,
  insertReview,
  setReviewLike,
  insertReviewComment,
  insertReviewReport,
  setFollowUser,
  insertCustomList,
  removeCustomList,
  addMovieToListDb
} from './services/cinelogApi.js';
import {
  INITIAL_MOVIES,
  INITIAL_COLLECTIONS,
  SEED_USERS,
  INITIAL_REVIEWS
} from './data/seedData.js';
import { CineLogLogo } from './components/CineLogLogo.jsx';
import { UserNavDropdown } from './components/UserNavDropdown.jsx';
import { AuthModal } from './components/AuthModal.jsx';
import { LogMovieModal } from './components/LogMovieModal.jsx';
import { AiMovieAssistant } from './components/AiMovieAssistant.jsx';
import { RandomMovieModal } from './components/RandomMovieModal.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { DiscoveryPage } from './pages/DiscoveryPage.jsx';
import { MovieDetailPage } from './pages/MovieDetailPage.jsx';
import { UserProfilePage } from './pages/UserProfilePage.jsx';
import { SocialFeedPage } from './pages/SocialFeedPage.jsx';
import { UnderratedPage } from './pages/UnderratedPage.jsx';
import { ListsPage } from './pages/ListsPage.jsx';

export default function App() {
  // --- Navigation & View State ---
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'discover' | 'underrated' | 'lists' | 'profile'
  const [profileSubTab, setProfileSubTab] = useState('watched');
  const [selectedMovieId, setSelectedMovieId] = useState(null);
  const [viewedProfileUid, setViewedProfileUid] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
  }, [selectedMovieId, viewedProfileUid, activeTab]);

  // --- Auth & User State ---
  const [currentUser, setCurrentUser] = useState(null); // null = guest, object = logged-in CineLog member
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup' | 'forgot'
  const [authPendingAction, setAuthPendingAction] = useState(null);

  // --- Data State ---
  const [movies, setMovies] = useState(INITIAL_MOVIES);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [collections, setCollections] = useState(INITIAL_COLLECTIONS);
  const [communityUsers, setCommunityUsers] = useState(SEED_USERS);

  // User-specific collections/logs
  const [userLogs, setUserLogs] = useState({}); // { [movieId]: { watched: bool, liked: bool, rating: number, watchedDate: string } }
  const [watchlist, setWatchlist] = useState(["m3", "m16"]);
  const [customLists, setCustomLists] = useState([
    {
      id: "cl1",
      title: "Weekend Late-Night Marathon",
      description: "High-tension masterpieces best watched after midnight.",
      movieIds: ["m14", "m17", "m24"]
    }
  ]);

  // --- Discovery & Search Filters ---
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [selectedDecade, setSelectedDecade] = useState("All");
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState("popular");

  // --- Modals & Drawers ---
  const [logModalMovie, setLogModalMovie] = useState(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [randomOpen, setRandomOpen] = useState(false);
  const [apiSettingsOpen, setApiSettingsOpen] = useState(false);
  const [tmdbApiKey, setTmdbApiKey] = useState("");
  const [toast, setToast] = useState(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (authModalOpen) {
          setAuthModalOpen(false);
          setAuthPendingAction(null);
        } else if (logModalMovie) {
          setLogModalMovie(null);
        } else if (apiSettingsOpen) {
          setApiSettingsOpen(false);
        } else if (aiOpen) {
          setAiOpen(false);
        } else if (randomOpen) {
          setRandomOpen(false);
        }
      } else if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authModalOpen, logModalMovie, apiSettingsOpen, aiOpen, randomOpen]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ==========================================================================
  // SUPABASE PUBLIC DATA LOAD & AUTH SESSION SYNC
  // ==========================================================================
  const loadPublicData = async () => {
    if (!supabase) return;
    try {
      const data = await fetchPublicData();
      if (!data) return;
      if (data.movies.length > 0) setMovies(data.movies);
      if (data.collections.length > 0) setCollections(data.collections);
      if (data.profiles.length > 0) setCommunityUsers(data.profiles);
      if (data.reviews.length > 0) setReviews(data.reviews);
    } catch (err) {
      console.warn("Supabase public load notice (using local fallback):", err.message);
    }
  };

  const hydratingRef = useRef(null);

  const hydrateSignedInUser = async (authUser) => {
    if (!authUser) {
      hydratingRef.current = null;
      setCurrentUser(null);
      setUserLogs({});
      setWatchlist([]);
      setCustomLists([]);
      return;
    }
    if (hydratingRef.current === authUser.id) return;
    hydratingRef.current = authUser.id;
    try {
      const [profile, privateState] = await Promise.all([
        ensureUserProfile(authUser),
        fetchUserPrivateState(authUser.id)
      ]);
      if (profile) {
        setCurrentUser(profile);
        setCommunityUsers(prev => {
          const exists = prev.some(u => u.uid === profile.uid);
          return exists ? prev.map(u => (u.uid === profile.uid ? profile : u)) : [profile, ...prev];
        });
      }
      if (privateState) {
        setUserLogs(privateState.userLogs);
        setWatchlist(privateState.watchlist);
        setCustomLists(privateState.customLists);
        if (privateState.reportedReviewIds.size > 0) {
          setReviews(prev =>
            prev.map(r => (privateState.reportedReviewIds.has(r.id) ? { ...r, reported: true } : r))
          );
        }
      }
    } catch (err) {
      hydratingRef.current = null;
      console.warn("Supabase user hydration notice:", err.message);
    }
  };

  useEffect(() => {
    loadPublicData();

    if (!supabase) return;

    // Surface OAuth callback errors if redirected back with ?error=...
    const urlParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const oauthErr = urlParams.get('error_description') || urlParams.get('error') || hashParams.get('error_description') || hashParams.get('error');
    const hadOAuthParams = urlParams.has('code') || urlParams.has('error') || hashParams.has('access_token') || hashParams.has('error');

    if (oauthErr) {
      showToast(oauthErr, "error");
    }
    if (hadOAuthParams) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    let handledInitialSession = false;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user && !handledInitialSession) {
        handledInitialSession = true;
        hydrateSignedInUser(session.user);
        if (hadOAuthParams && !oauthErr) {
          showToast("Signed in with Google!");
        }
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        handledInitialSession = false;
        hydratingRef.current = null;
        setCurrentUser(null);
        setUserLogs({});
        setWatchlist(["m3", "m16"]);
        setCustomLists([]);
      } else if (session?.user && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')) {
        if (!handledInitialSession || event === 'SIGNED_IN') {
          handledInitialSession = true;
          hydrateSignedInUser(session.user);
        }
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Optional live TMDB search integration if user enters an API key
  useEffect(() => {
    if (!tmdbApiKey || searchQuery.trim().length < 3) return;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api.themoviedb.org/3/search/movie?api_key=${encodeURIComponent(tmdbApiKey)}&query=${encodeURIComponent(searchQuery)}`
        );
        if (!res.ok) return;
        const data = await res.json();
        if (data.results && data.results.length > 0) {
          const mapped = data.results.slice(0, 8).map(item => ({
            id: `tmdb_${item.id}`,
            title: item.title,
            year: item.release_date ? parseInt(item.release_date.slice(0, 4)) : 2024,
            director: "TMDB Catalog",
            cast: ["Featured Cast"],
            genres: ["Drama", "Thriller"],
            runtime: 120,
            rating: Number(((item.vote_average || 7.5) / 2).toFixed(1)),
            ratingCount: item.vote_count || 500,
            tagline: "",
            synopsis: item.overview || "Synopsis available on TMDB.",
            poster: item.poster_path
              ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
              : INITIAL_MOVIES[0].poster,
            backdrop: item.backdrop_path
              ? `https://image.tmdb.org/t/p/original${item.backdrop_path}`
              : INITIAL_MOVIES[0].backdrop,
            trailerId: "Way9Dexny3w",
            trending: false,
            popularWeek: false
          }));
          setMovies(prev => {
            const existingIds = new Set(prev.map(m => m.id));
            const fresh = mapped.filter(m => !existingIds.has(m.id));
            return [...prev, ...fresh];
          });
        }
      } catch (err) {
        console.warn("TMDB fetch error:", err);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery, tmdbApiKey]);

  // ==========================================================================
  // AUTHENTICATION GUARD & HANDLERS
  // ==========================================================================
  const requireAuth = (actionCallback) => {
    if (currentUser) {
      actionCallback();
    } else {
      setAuthPendingAction(() => actionCallback);
      setAuthMode('login');
      setAuthModalOpen(true);
    }
  };

  const handleLogout = async () => {
    try {
      if (supabase) await supabase.auth.signOut();
    } catch (e) {
      console.warn(e);
    }
    hydratingRef.current = null;
    setCurrentUser(null);
    setUserLogs({});
    setWatchlist(["m3", "m16"]);
    setCustomLists([]);
    setActiveTab('home');
    setSelectedMovieId(null);
    setViewedProfileUid(null);
    showToast("Signed out of CineLog");
  };

  // ==========================================================================
  // CORE MOVIE & SOCIAL ACTIONS
  // ==========================================================================
  const toggleWatched = (movieId) => {
    requireAuth(async () => {
      const movie = movies.find(m => m.id === movieId);
      const existing = userLogs[movieId] || {};
      const nextWatched = !existing.watched;
      const nextDate = nextWatched ? new Date().toISOString().slice(0, 10) : existing.watchedDate;
      const prevLogs = userLogs;
      const prevWatchlist = watchlist;
      const nextLogs = {
        ...userLogs,
        [movieId]: {
          ...existing,
          watched: nextWatched,
          watchedDate: nextDate
        }
      };
      setUserLogs(nextLogs);

      let nextWatchlist = watchlist;
      const wasInWatchlist = watchlist.includes(movieId);
      if (nextWatched && wasInWatchlist) {
        nextWatchlist = watchlist.filter(id => id !== movieId);
        setWatchlist(nextWatchlist);
      }

      if (supabase && movie) {
        try {
          await upsertMovieLog(currentUser.uid, movie, {
            watched: nextWatched,
            liked: existing.liked,
            rating: existing.rating,
            watchedDate: nextDate,
            inWatchlist: nextWatchlist.includes(movieId)
          });
        } catch (err) {
          setUserLogs(prevLogs);
          setWatchlist(prevWatchlist);
          showToast(`Could not save watch log: ${err.message}`, "error");
          return;
        }
      }
      showToast(nextWatched ? "Marked as watched" : "Removed from watched");
    });
  };

  const toggleLikeMovie = (movieId) => {
    requireAuth(async () => {
      const movie = movies.find(m => m.id === movieId);
      const existing = userLogs[movieId] || {};
      const nextLiked = !existing.liked;
      const prevLogs = userLogs;
      const nextLogs = {
        ...userLogs,
        [movieId]: { ...existing, liked: nextLiked }
      };
      setUserLogs(nextLogs);

      if (supabase && movie) {
        try {
          await upsertMovieLog(currentUser.uid, movie, {
            watched: existing.watched,
            liked: nextLiked,
            rating: existing.rating,
            watchedDate: existing.watchedDate,
            inWatchlist: watchlist.includes(movieId)
          });
        } catch (err) {
          setUserLogs(prevLogs);
          showToast(`Could not save like: ${err.message}`, "error");
          return;
        }
      }
      showToast(nextLiked ? "Added to liked films" : "Removed like");
    });
  };

  const rateMovie = (movieId, newRating) => {
    requireAuth(async () => {
      const movie = movies.find(m => m.id === movieId);
      const existing = userLogs[movieId] || {};
      const watchedDate = existing.watchedDate || new Date().toISOString().slice(0, 10);
      const prevLogs = userLogs;
      const nextLogs = {
        ...userLogs,
        [movieId]: {
          ...existing,
          watched: true,
          rating: newRating,
          watchedDate
        }
      };
      setUserLogs(nextLogs);

      if (supabase && movie) {
        try {
          await upsertMovieLog(currentUser.uid, movie, {
            watched: true,
            liked: existing.liked,
            rating: newRating,
            watchedDate,
            inWatchlist: watchlist.includes(movieId)
          });
        } catch (err) {
          setUserLogs(prevLogs);
          showToast(`Could not save rating: ${err.message}`, "error");
          return;
        }
      }
      showToast(newRating > 0 ? `Rated ${newRating.toFixed(1)} stars` : "Rating cleared");
    });
  };

  const toggleWatchlist = (movieId) => {
    requireAuth(async () => {
      const movie = movies.find(m => m.id === movieId);
      const exists = watchlist.includes(movieId);
      const prevWatchlist = watchlist;
      const nextWatchlist = exists
        ? watchlist.filter(id => id !== movieId)
        : [movieId, ...watchlist];
      setWatchlist(nextWatchlist);

      if (supabase && movie) {
        try {
          const existing = userLogs[movieId] || {};
          await upsertMovieLog(currentUser.uid, movie, {
            watched: existing.watched,
            liked: existing.liked,
            rating: existing.rating,
            watchedDate: existing.watchedDate,
            inWatchlist: !exists
          });
        } catch (err) {
          setWatchlist(prevWatchlist);
          showToast(`Could not update watchlist: ${err.message}`, "error");
          return;
        }
      }
      showToast(exists ? "Removed from Watchlist" : "Added to Watchlist");
    });
  };

  const publishReview = async ({ movieId, rating, text, watchedDate, rewatch }) => {
    if (!currentUser) return;
    const movie = movies.find(m => m.id === movieId);
    const effectiveRating = rating || (userLogs[movieId]?.rating || 4.0);
    const effectiveDate = watchedDate || new Date().toISOString().slice(0, 10);

    const optimisticRev = {
      id: `rev_${Date.now()}`,
      movieId,
      userId: currentUser.uid,
      userName: currentUser.name,
      userHandle: currentUser.username,
      userAvatar: currentUser.avatar,
      rating: effectiveRating,
      text: text.trim(),
      watchedDate: effectiveDate,
      rewatch: Boolean(rewatch),
      likes: [],
      comments: [],
      reported: false,
      createdAt: Date.now()
    };

    const prevLogs = userLogs;
    const prevWatchlist = watchlist;
    const existing = userLogs[movieId] || {};
    const nextLogs = {
      ...userLogs,
      [movieId]: {
        ...existing,
        watched: true,
        rating: effectiveRating,
        watchedDate: effectiveDate
      }
    };
    setUserLogs(nextLogs);

    if (watchlist.includes(movieId)) {
      setWatchlist(prev => prev.filter(id => id !== movieId));
    }

    setReviews(prev => [optimisticRev, ...prev]);

    if (supabase && movie) {
      try {
        const [savedRev] = await Promise.all([
          insertReview(currentUser.uid, movie, {
            rating: effectiveRating,
            text,
            watchedDate: effectiveDate,
            rewatch
          }),
          upsertMovieLog(currentUser.uid, movie, {
            watched: true,
            liked: existing.liked,
            rating: effectiveRating,
            watchedDate: effectiveDate,
            inWatchlist: false
          })
        ]);
        if (savedRev) {
          setReviews(prev =>
            prev.map(r => (r.id === optimisticRev.id ? { ...r, id: savedRev.id } : r))
          );
        }
      } catch (e) {
        setReviews(prev => prev.filter(r => r.id !== optimisticRev.id));
        setUserLogs(prevLogs);
        setWatchlist(prevWatchlist);
        showToast(`Failed to save review: ${e.message}`, "error");
        return;
      }
    }
    showToast("Review published to CineLog!");
  };

  const toggleLikeReview = async (reviewId) => {
    requireAuth(async () => {
      const uid = currentUser.uid;
      const target = reviews.find(r => r.id === reviewId);
      const currentlyLiked = Boolean(target?.likes?.includes(uid));
      const prevReviews = reviews;

      setReviews(prev =>
        prev.map(r => {
          if (r.id !== reviewId) return r;
          const nextLikes = currentlyLiked
            ? r.likes.filter(id => id !== uid)
            : [...(r.likes || []), uid];
          return { ...r, likes: nextLikes };
        })
      );

      if (supabase) {
        try {
          await setReviewLike(reviewId, uid, !currentlyLiked);
        } catch (err) {
          setReviews(prevReviews);
          showToast(`Could not update like: ${err.message}`, "error");
        }
      }
    });
  };

  const addCommentToReview = async (reviewId, commentText) => {
    requireAuth(async () => {
      if (!commentText.trim()) return;
      const prevReviews = reviews;
      const newComment = {
        id: `c_${Date.now()}`,
        userName: currentUser.name,
        userHandle: currentUser.username,
        text: commentText.trim(),
        createdAt: "Just now"
      };
      setReviews(prev =>
        prev.map(r => {
          if (r.id !== reviewId) return r;
          return { ...r, comments: [...(r.comments || []), newComment] };
        })
      );

      if (supabase) {
        try {
          await insertReviewComment(reviewId, currentUser.uid, commentText);
        } catch (err) {
          setReviews(prevReviews);
          showToast(`Could not post comment: ${err.message}`, "error");
          return;
        }
      }
      showToast("Comment added");
    });
  };

  const reportReview = (reviewId) => {
    requireAuth(async () => {
      const prevReviews = reviews;
      setReviews(prev => prev.map(r => (r.id === reviewId ? { ...r, reported: true } : r)));
      if (supabase) {
        try {
          await insertReviewReport(reviewId, currentUser.uid);
        } catch (err) {
          setReviews(prevReviews);
          showToast(`Could not flag review: ${err.message}`, "error");
          return;
        }
      }
      showToast("Review flagged for moderator review", "info");
    });
  };

  const toggleFollowUser = (targetUid) => {
    requireAuth(async () => {
      if (targetUid === currentUser.uid) return;
      const isFollowing = currentUser.following?.includes(targetUid);
      const nextFollowing = isFollowing
        ? currentUser.following.filter(id => id !== targetUid)
        : [...(currentUser.following || []), targetUid];

      const prevUser = currentUser;
      const prevCommunity = communityUsers;
      const updatedUser = { ...currentUser, following: nextFollowing };
      setCurrentUser(updatedUser);
      setCommunityUsers(prev =>
        prev.map(u => {
          if (u.uid !== targetUid) return u;
          const nextFollowers = isFollowing
            ? u.followers.filter(id => id !== currentUser.uid)
            : [...u.followers, currentUser.uid];
          return { ...u, followers: nextFollowers };
        })
      );

      if (supabase) {
        try {
          await setFollowUser(currentUser.uid, targetUid, !isFollowing);
        } catch (err) {
          setCurrentUser(prevUser);
          setCommunityUsers(prevCommunity);
          showToast(`Could not update follow: ${err.message}`, "error");
          return;
        }
      }
      showToast(isFollowing ? "Unfollowed user" : "Following user");
    });
  };

  // ==========================================================================
  // DERIVED DATA & FILTERING
  // ==========================================================================
  const filteredMovies = useMemo(() => {
    return movies
      .filter(m => {
        const q = searchQuery.toLowerCase().trim();
        const matchesQuery =
          !q ||
          m.title.toLowerCase().includes(q) ||
          m.director.toLowerCase().includes(q) ||
          m.cast.some(actor => actor.toLowerCase().includes(q));
        const matchesGenre = selectedGenre === "All" || m.genres.includes(selectedGenre);
        const matchesRating = m.rating >= minRating;
        let matchesDecade = true;
        if (selectedDecade === "2020s") matchesDecade = m.year >= 2020;
        else if (selectedDecade === "2010s") matchesDecade = m.year >= 2010 && m.year < 2020;
        else if (selectedDecade === "2000s") matchesDecade = m.year >= 2000 && m.year < 2010;
        else if (selectedDecade === "Classics") matchesDecade = m.year < 2000;

        return matchesQuery && matchesGenre && matchesRating && matchesDecade;
      })
      .sort((a, b) => {
        if (sortBy === "rating") return b.rating - a.rating;
        if (sortBy === "newest") return b.year - a.year;
        if (sortBy === "oldest") return a.year - b.year;
        return b.ratingCount - a.ratingCount;
      });
  }, [movies, searchQuery, selectedGenre, selectedDecade, minRating, sortBy]);

  // Personalized recommendations based on user's watched/liked genres
  const recommendedMovies = useMemo(() => {
    const watchedIds = Object.keys(userLogs).filter(id => userLogs[id]?.watched);
    if (watchedIds.length === 0) {
      return movies.filter(m => m.rating >= 4.4).slice(0, 6);
    }
    const genreScores = {};
    watchedIds.forEach(id => {
      const m = movies.find(item => item.id === id);
      const weight = (userLogs[id]?.rating || 3.5) + (userLogs[id]?.liked ? 2 : 0);
      m?.genres.forEach(g => {
        genreScores[g] = (genreScores[g] || 0) + weight;
      });
    });

    return movies
      .filter(m => !watchedIds.includes(m.id))
      .map(m => {
        const score = m.genres.reduce((acc, g) => acc + (genreScores[g] || 0), 0) + m.rating;
        return { ...m, recScore: score };
      })
      .sort((a, b) => b.recScore - a.recScore)
      .slice(0, 6);
  }, [movies, userLogs]);

  const selectedMovie = useMemo(
    () => movies.find(m => m.id === selectedMovieId) || null,
    [movies, selectedMovieId]
  );

  // ==========================================================================
  // RENDER UI
  // ==========================================================================
  return (
    <div className="min-h-screen flex flex-col bg-[#14181C] text-[#9AB] font-sans selection:bg-[#00E054] selection:text-[#14181C]">
      {/* TOP NAVIGATION BAR (Letterboxd-inspired compact header) */}
      <header className="sticky top-0 z-40 bg-[#14181C]/90 backdrop-blur-md border-b border-white/[0.06]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-[64px] sm:h-[68px] flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-3 xl:gap-5 shrink-0">
            <button
              onClick={() => {
                setSelectedMovieId(null);
                setViewedProfileUid(null);
                setActiveTab('home');
              }}
              className="focus:outline-none cursor-pointer shrink-0"
              aria-label="CineLog Home"
            >
              <CineLogLogo size="md" />
            </button>

            {/* Primary Nav Links */}
            <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1">
              {[
                { id: 'home', label: 'Home' },
                { id: 'discover', label: 'Films' },
                { id: 'underrated', label: 'Underrated' },
                { id: 'lists', label: 'Lists' }
              ].map(item => {
                const isActive = activeTab === item.id && !selectedMovieId && !viewedProfileUid;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedMovieId(null);
                      setViewedProfileUid(null);
                      setActiveTab(item.id);
                    }}
                    className={`px-2.5 xl:px-3 py-1.5 rounded-[4px] text-[11px] xl:text-[12px] font-bold uppercase tracking-[0.06em] xl:tracking-[0.09em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'text-white bg-[#2C3440]/80'
                        : 'text-[#9AB] hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Cluster: Search, CineBot, Auth / + Log */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 xl:gap-3 shrink-0">
            {/* Compact Search Bar (Letterboxd white-on-focus input) */}
            <div className="hidden sm:flex items-center w-44 lg:w-36 xl:w-52 relative group">
              <Search size={13} className="absolute left-3 text-[#678] group-focus-within:text-[#445566] transition-colors pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeTab !== 'discover') {
                    setSelectedMovieId(null);
                    setActiveTab('discover');
                  }
                }}
                placeholder="Search films..."
                className="w-full bg-[#2C3440]/75 text-xs font-medium text-white placeholder-[#7D8C9D] pl-8 pr-7 py-1.5 rounded-full border border-white/5 focus:bg-white focus:text-[#14181C] focus:placeholder-[#678] focus:outline-none transition-all"
              />
              {searchQuery ? (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 text-[#678] hover:text-[#14181C] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              ) : (
                <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[9px] font-bold text-[#678] bg-[#14181C]/70 rounded-full absolute right-2 pointer-events-none group-focus-within:hidden">
                  /
                </kbd>
              )}
            </div>

            <button
              onClick={() => setRandomOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#222A34] hover:bg-[#2C3644] border border-white/10 hover:border-[#FF8000]/60 text-[#E1E7EF] hover:text-white text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm shrink-0"
              title="Random Movie Suggester"
              aria-label="Random Movie Suggester"
            >
              <Dices size={14} className="text-[#FF8000]" />
              <span className="hidden xl:inline">Random</span>
            </button>

            <button
              onClick={() => setAiOpen(true)}
              className="flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-full bg-[#222A34] hover:bg-[#2C3644] border border-white/10 hover:border-[#00E054]/50 text-[#E1E7EF] hover:text-white text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm shrink-0"
              title="Open CineBot AI Movie Assistant"
            >
              <span className="flex items-center -space-x-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF8000]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#00E054]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#40BCF4]" />
              </span>
              <span className="hidden xl:inline">CineBot</span>
              <Sparkles size={12} className="text-[#00E054] xl:hidden" />
            </button>

            {currentUser ? (
              <>
                <button
                  onClick={() => setLogModalMovie(movies[0])}
                  className="hidden sm:flex items-center gap-1 bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-[11px] uppercase tracking-[0.09em] px-3 py-1.5 rounded-[4px] shadow-md shadow-[#00E054]/15 transition-colors cursor-pointer"
                >
                  <Plus size={14} strokeWidth={3} />
                  Log
                </button>

                <UserNavDropdown
                  user={currentUser}
                  onNavigate={(tab) => {
                    setSelectedMovieId(null);
                    setViewedProfileUid(null);
                    if (tab === 'profile:stats') {
                      setProfileSubTab('stats');
                      setActiveTab('profile');
                    } else {
                      setProfileSubTab('watched');
                      setActiveTab(tab);
                    }
                  }}
                  onOpenSettings={() => setApiSettingsOpen(true)}
                  onLogout={handleLogout}
                />
              </>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setAuthModalOpen(true);
                  }}
                  className="px-2 sm:px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.09em] text-[#9AB] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setAuthMode('signup');
                    setAuthModalOpen(true);
                  }}
                  className="hidden sm:inline-flex px-3 py-1.5 rounded-[4px] bg-[#00E054] hover:bg-[#00c449] text-[#14181C] text-[11px] font-extrabold uppercase tracking-[0.09em] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Create Account
                </button>
              </div>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="lg:hidden p-1.5 sm:p-2 text-[#9AB] hover:text-white cursor-pointer shrink-0"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#1C2228] border-b border-[#2C3440] px-4 py-3 space-y-2">
            <div className="relative mb-2">
              <Search size={15} className="absolute left-3 top-2.5 text-[#678]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setActiveTab('discover');
                }}
                placeholder="Search films, actors, directors..."
                className="w-full bg-[#14181C] text-sm text-white pl-9 pr-4 py-2 rounded-lg border border-[#2C3440]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'home', label: 'Home' },
                { id: 'discover', label: 'Films' },
                { id: 'underrated', label: 'Underrated' },
                { id: 'lists', label: 'Lists' },
                ...(currentUser ? [{ id: 'profile', label: 'My Profile' }] : [])
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setSelectedMovieId(null);
                    setViewedProfileUid(null);
                    setActiveTab(tab.id);
                    setMobileMenuOpen(false);
                  }}
                  className="text-left px-3 py-2 rounded-lg bg-[#242C34] text-xs font-bold uppercase text-white"
                >
                  {tab.label}
                </button>
              ))}
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setRandomOpen(true);
                }}
                className="text-left px-3 py-2 rounded-lg bg-[#242C34] text-xs font-bold uppercase text-[#FF8000] flex items-center gap-1.5"
              >
                <Dices size={13} /> Random Movie
              </button>
            </div>
            {!currentUser && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setAuthMode('login');
                    setAuthModalOpen(true);
                  }}
                  className="py-2 rounded-lg bg-[#2C3440] text-xs font-bold uppercase text-white text-center"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setAuthMode('signup');
                    setAuthModalOpen(true);
                  }}
                  className="py-2 rounded-lg bg-[#00E054] text-[#14181C] text-xs font-extrabold uppercase text-center"
                >
                  Create Account
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* MAIN CONTENT ROUTER */}
      <main className="relative z-10 flex-1 w-full pb-20">
        {selectedMovie ? (
          <MovieDetailPage
            movie={selectedMovie}
            allMovies={movies}
            reviews={reviews.filter(r => r.movieId === selectedMovie.id)}
            userLog={userLogs[selectedMovie.id]}
            inWatchlist={watchlist.includes(selectedMovie.id)}
            customLists={customLists}
            currentUser={currentUser}
            onBack={() => setSelectedMovieId(null)}
            onSelectMovie={(id) => setSelectedMovieId(id)}
            onToggleWatched={() => toggleWatched(selectedMovie.id)}
            onToggleLike={() => toggleLikeMovie(selectedMovie.id)}
            onRate={(val) => rateMovie(selectedMovie.id, val)}
            onToggleWatchlist={() => toggleWatchlist(selectedMovie.id)}
            onOpenLogModal={() => requireAuth(() => setLogModalMovie(selectedMovie))}
            onLikeReview={toggleLikeReview}
            onCommentReview={addCommentToReview}
            onReportReview={reportReview}
            onAddToCustomList={(listId) => {
              requireAuth(async () => {
                const nextLists = customLists.map(l => {
                  if (l.id !== listId) return l;
                  const exists = l.movieIds.includes(selectedMovie.id);
                  return {
                    ...l,
                    movieIds: exists ? l.movieIds : [...l.movieIds, selectedMovie.id]
                  };
                });
                setCustomLists(nextLists);
                showToast("Added film to custom list");
                if (supabase) {
                  try {
                    await addMovieToListDb(listId, selectedMovie);
                  } catch (err) {
                    console.warn("Add to list error:", err.message);
                  }
                }
              });
            }}
            onViewUser={(uid) => {
              setSelectedMovieId(null);
              setViewedProfileUid(uid);
            }}
          />
        ) : viewedProfileUid ? (
          <UserProfilePage
            profileUser={
              viewedProfileUid === currentUser?.uid
                ? currentUser
                : communityUsers.find(u => u.uid === viewedProfileUid) || communityUsers[0]
            }
            isOwnProfile={viewedProfileUid === currentUser?.uid}
            currentUser={currentUser}
            movies={movies}
            reviews={reviews}
            userLogs={viewedProfileUid === currentUser?.uid ? userLogs : { m1: { watched: true, rating: 5 }, m4: { watched: true, rating: 5 }, m5: { watched: true, rating: 4.5 }, m7: { watched: true, rating: 4.5 } }}
            watchlist={viewedProfileUid === currentUser?.uid ? watchlist : ["m2", "m19"]}
            customLists={viewedProfileUid === currentUser?.uid ? customLists : []}
            onSelectMovie={(id) => setSelectedMovieId(id)}
            onToggleFollow={() => toggleFollowUser(viewedProfileUid)}
            onUpdateProfile={async (updates) => {
              const updated = { ...currentUser, ...updates };
              setCurrentUser(updated);
              showToast("Profile updated");
              if (supabase && currentUser) {
                try {
                  await updateProfileRow(currentUser.uid, updates);
                } catch (err) {
                  console.warn("Profile update error:", err.message);
                }
              }
            }}
            onToggleWatchlist={toggleWatchlist}
            onToggleWatched={toggleWatched}
            onCreateList={async (title, desc) => {
              const tempId = `cl_${Date.now()}`;
              setCustomLists(prev => [...prev, { id: tempId, title, description: desc, movieIds: [] }]);
              showToast("Custom list created");
              if (supabase && currentUser) {
                try {
                  const created = await insertCustomList(currentUser.uid, title, desc);
                  if (created) {
                    setCustomLists(prev => prev.map(l => (l.id === tempId ? created : l)));
                  }
                } catch (err) {
                  console.warn("Create list error:", err.message);
                }
              }
            }}
            onDeleteList={async (listId) => {
              setCustomLists(prev => prev.filter(l => l.id !== listId));
              showToast("List removed");
              if (supabase) {
                try {
                  await removeCustomList(listId);
                } catch (err) {
                  console.warn("Delete list error:", err.message);
                }
              }
            }}
            onBack={() => setViewedProfileUid(null)}
          />
        ) : activeTab === 'home' ? (
          <HomePage
            movies={movies}
            recommendedMovies={recommendedMovies}
            reviews={reviews}
            collections={collections.filter(c => c.featured)}
            communityUsers={communityUsers}
            currentUser={currentUser}
            userLogs={userLogs}
            watchlist={watchlist}
            onSelectMovie={(id) => setSelectedMovieId(id)}
            onToggleWatched={toggleWatched}
            onToggleWatchlist={toggleWatchlist}
            onLikeReview={toggleLikeReview}
            onCommentReview={addCommentToReview}
            onExploreAll={() => setActiveTab('discover')}
            onOpenSignup={() => {
              setAuthMode('signup');
              setAuthModalOpen(true);
            }}
            onViewUser={(uid) => setViewedProfileUid(uid)}
          />
        ) : activeTab === 'discover' ? (
          <DiscoveryPage
            movies={filteredMovies}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedGenre={selectedGenre}
            setSelectedGenre={setSelectedGenre}
            selectedDecade={selectedDecade}
            setSelectedDecade={setSelectedDecade}
            minRating={minRating}
            setMinRating={setMinRating}
            sortBy={sortBy}
            setSortBy={setSortBy}
            userLogs={userLogs}
            watchlist={watchlist}
            onSelectMovie={(id) => setSelectedMovieId(id)}
            onToggleWatched={toggleWatched}
            onToggleWatchlist={toggleWatchlist}
          />
        ) : activeTab === 'underrated' ? (
          <UnderratedPage
            movies={movies}
            userLogs={userLogs}
            watchlist={watchlist}
            onSelectMovie={(id) => setSelectedMovieId(id)}
            onToggleWatched={toggleWatched}
            onToggleWatchlist={toggleWatchlist}
          />
        ) : activeTab === 'social' ? (
          <SocialFeedPage
            reviews={reviews}
            movies={movies}
            communityUsers={communityUsers}
            currentUser={currentUser}
            onSelectMovie={(id) => setSelectedMovieId(id)}
            onLikeReview={toggleLikeReview}
            onCommentReview={addCommentToReview}
            onReportReview={reportReview}
            onToggleFollow={toggleFollowUser}
            onViewUser={(uid) => setViewedProfileUid(uid)}
          />
        ) : activeTab === 'lists' ? (
          <ListsPage
            movies={movies}
            collections={collections}
            customLists={customLists}
            currentUser={currentUser}
            userLogs={userLogs}
            watchlist={watchlist}
            onSelectMovie={(id) => setSelectedMovieId(id)}
            onToggleWatched={toggleWatched}
            onToggleWatchlist={toggleWatchlist}
            onOpenLogin={() => {
              setAuthMode('login');
              setAuthModalOpen(true);
            }}
            onCreateList={async (title, desc) => {
              const tempId = `cl_${Date.now()}`;
              setCustomLists(prev => [...prev, { id: tempId, title, description: desc, movieIds: [] }]);
              showToast("Custom list created");
              if (supabase && currentUser) {
                try {
                  const created = await insertCustomList(currentUser.uid, title, desc);
                  if (created) {
                    setCustomLists(prev => prev.map(l => (l.id === tempId ? created : l)));
                  }
                } catch (err) {
                  console.warn("Create list error:", err.message);
                }
              }
            }}
            onDeleteList={async (listId) => {
              setCustomLists(prev => prev.filter(l => l.id !== listId));
              showToast("List removed");
              if (supabase) {
                try {
                  await removeCustomList(listId);
                } catch (err) {
                  console.warn("Delete list error:", err.message);
                }
              }
            }}
          />
        ) : activeTab === 'profile' ? (
          <UserProfilePage
            profileUser={currentUser || communityUsers[0]}
            isOwnProfile={Boolean(currentUser)}
            currentUser={currentUser}
            movies={movies}
            reviews={reviews}
            userLogs={userLogs}
            watchlist={watchlist}
            customLists={customLists}
            initialSubTab={profileSubTab}
            onOpenLogin={() => {
              setAuthMode('login');
              setAuthModalOpen(true);
            }}
            onSelectMovie={(id) => setSelectedMovieId(id)}
            onToggleFollow={() => {}}
            onUpdateProfile={async (updates) => {
              if (!currentUser) return;
              const updated = { ...currentUser, ...updates };
              setCurrentUser(updated);
              showToast("Profile updated");
              if (supabase) {
                try {
                  await updateProfileRow(currentUser.uid, updates);
                } catch (err) {
                  console.warn("Profile update error:", err.message);
                }
              }
            }}
            onToggleWatchlist={toggleWatchlist}
            onToggleWatched={toggleWatched}
            onCreateList={async (title, desc) => {
              const tempId = `cl_${Date.now()}`;
              setCustomLists(prev => [...prev, { id: tempId, title, description: desc, movieIds: [] }]);
              showToast("Custom list created");
              if (supabase && currentUser) {
                try {
                  const created = await insertCustomList(currentUser.uid, title, desc);
                  if (created) {
                    setCustomLists(prev => prev.map(l => (l.id === tempId ? created : l)));
                  }
                } catch (err) {
                  console.warn("Create list error:", err.message);
                }
              }
            }}
            onDeleteList={async (listId) => {
              setCustomLists(prev => prev.filter(l => l.id !== listId));
              showToast("List removed");
              if (supabase) {
                try {
                  await removeCustomList(listId);
                } catch (err) {
                  console.warn("Delete list error:", err.message);
                }
              }
            }}
          />
        ) : null}
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-[#2C3440] bg-[#1D232A] py-9 px-4 sm:px-6 text-xs text-[#678]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CineLogLogo size="sm" />
            <span className="text-[#445566]">•</span>
            <span className="text-[#9AB]">Discover. Watch. Rate. Review.</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 uppercase tracking-wider font-bold text-[11px]">
            <button onClick={() => { setSelectedMovieId(null); setViewedProfileUid(null); setActiveTab('discover'); }} className="hover:text-white transition-colors cursor-pointer">Films</button>
            <button onClick={() => { setSelectedMovieId(null); setViewedProfileUid(null); setActiveTab('underrated'); }} className="hover:text-white transition-colors cursor-pointer">Underrated</button>
            <button onClick={() => { setSelectedMovieId(null); setViewedProfileUid(null); setActiveTab('lists'); }} className="hover:text-white transition-colors cursor-pointer">Lists</button>
            <button onClick={() => setAiOpen(true)} className="hover:text-[#40BCF4] transition-colors cursor-pointer">CineBot</button>
            <button onClick={() => setApiSettingsOpen(true)} className="hover:text-white transition-colors cursor-pointer">API</button>
          </div>
        </div>
      </footer>

      {/* ====================================================================
          MODALS & DRAWERS
      ==================================================================== */}

      {/* 1. AUTHENTICATION MODAL (LOGIN, SIGNUP, FORGOT PASSWORD) */}
      {authModalOpen && (
        <AuthModal
          initialMode={authMode}
          communityUsers={communityUsers}
          onClose={() => {
            setAuthModalOpen(false);
            setAuthPendingAction(null);
          }}
          onSuccess={(userProfile) => {
            setCurrentUser(userProfile);
            setAuthModalOpen(false);
            showToast(`Welcome to CineLog, ${userProfile.name}!`);
            if (authPendingAction) {
              authPendingAction();
              setAuthPendingAction(null);
            }
          }}
        />
      )}

      {/* 2. LOG / REVIEW COMPOSER MODAL */}
      {logModalMovie && (
        <LogMovieModal
          initialMovie={logModalMovie}
          movies={movies}
          existingLog={userLogs[logModalMovie.id]}
          onClose={() => setLogModalMovie(null)}
          onSubmit={(data) => {
            publishReview(data);
            setLogModalMovie(null);
          }}
        />
      )}

      {/* 3. AI MOVIE ASSISTANT DRAWER ("CineBot") */}
      {aiOpen && (
        <AiMovieAssistant
          movies={movies}
          userLogs={userLogs}
          watchlist={watchlist}
          currentUser={currentUser}
          onClose={() => setAiOpen(false)}
          onSelectMovie={(id) => {
            setAiOpen(false);
            setSelectedMovieId(id);
          }}
          onAddWatchlist={toggleWatchlist}
        />
      )}

      {/* 3B. RANDOM MOVIE SUGGESTER MODAL */}
      {randomOpen && (
        <RandomMovieModal
          movies={movies}
          userLogs={userLogs}
          watchlist={watchlist}
          suspendKeyboard={authModalOpen || Boolean(logModalMovie) || apiSettingsOpen}
          onClose={() => setRandomOpen(false)}
          onSelectMovie={(id) => setSelectedMovieId(id)}
          onToggleWatched={toggleWatched}
          onToggleWatchlist={toggleWatchlist}
        />
      )}

      {/* 4. OPTIONAL TMDB / API SETTINGS MODAL */}
      {apiSettingsOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1C2228] border border-[#2C3440] rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <SlidersHorizontal size={18} className="text-[#00E054]" />
                External Catalog & API Settings
              </h3>
              <button onClick={() => setApiSettingsOpen(false)} className="text-[#678] hover:text-white">
                <X size={20} />
              </button>
            </div>
            <p className="text-xs text-[#9AB] mb-4 leading-relaxed">
              CineLog includes a built-in curated catalog of iconic and contemporary films stored in Supabase. Optionally enter a TMDB v3 API Key below to expand live search results dynamically.
            </p>
            <label className="block text-xs font-bold uppercase text-[#9AB] mb-1.5">
              TMDB API Key (Optional)
            </label>
            <input
              type="text"
              value={tmdbApiKey}
              onChange={(e) => setTmdbApiKey(e.target.value)}
              placeholder="e.g. a1b2c3d4e5f6..."
              className="w-full bg-[#14181C] border border-[#2C3440] rounded-lg px-3 py-2 text-sm text-white focus:border-[#00E054] focus:outline-none mb-5"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setApiSettingsOpen(false)}
                className="px-4 py-2 rounded-lg bg-[#00E054] text-[#14181C] font-bold text-xs uppercase"
              >
                Save & Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1C2228]/95 backdrop-blur-md text-white px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-2 text-xs font-bold border animate-fade-up ${
            toast.type === 'error'
              ? 'border-rose-500/80 text-rose-200'
              : 'border-[#00E054]/70'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertTriangle size={16} className="text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 size={16} className="text-[#00E054] shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  X,
  Sparkles,
  Plus,
  Menu,
  SlidersHorizontal,
  CheckCircle2,
  Home,
  Compass,
  Activity,
  BarChart3
} from 'lucide-react';
import {
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  signOut
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  collection,
  query
} from 'firebase/firestore';
import { auth, db, appId } from './firebase/config.js';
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
import { HomePage } from './pages/HomePage.jsx';
import { DiscoveryPage } from './pages/DiscoveryPage.jsx';
import { MovieDetailPage } from './pages/MovieDetailPage.jsx';
import { UserProfilePage } from './pages/UserProfilePage.jsx';
import { SocialFeedPage } from './pages/SocialFeedPage.jsx';
import { StatsDashboardPage } from './pages/StatsDashboardPage.jsx';

export default function App() {
  // --- Navigation & View State ---
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'discover' | 'social' | 'profile' | 'stats'
  const [selectedMovieId, setSelectedMovieId] = useState(null);
  const [viewedProfileUid, setViewedProfileUid] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // --- Auth & User State ---
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [currentUser, setCurrentUser] = useState(null); // null = guest, object = logged-in CineLog member
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup' | 'forgot'
  const [authPendingAction, setAuthPendingAction] = useState(null);

  // --- Data State ---
  const [movies, setMovies] = useState(INITIAL_MOVIES);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [collections] = useState(INITIAL_COLLECTIONS);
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
  const [apiSettingsOpen, setApiSettingsOpen] = useState(false);
  const [tmdbApiKey, setTmdbApiKey] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ==========================================================================
  // FIREBASE AUTHENTICATION & FIRESTORE SYNC
  // ==========================================================================
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
      } catch (e) {
        console.warn("Auth init notice:", e.message);
      }
    };
    initAuth();

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser && !fbUser.isAnonymous && db) {
        // Restore persistent CineLog user profile from Firestore
        try {
          const profileRef = doc(db, 'artifacts', appId, 'users', fbUser.uid, 'profile', 'main');
          const snap = await getDoc(profileRef);
          if (snap.exists()) {
            setCurrentUser(snap.data());
          } else {
            const fallbackProfile = {
              uid: fbUser.uid,
              name: fbUser.displayName || fbUser.email?.split('@')[0] || "Cinephile",
              username: (fbUser.email?.split('@')[0] || "user_" + fbUser.uid.slice(0, 5)).toLowerCase().replace(/[^a-z0-9_]/g, ''),
              email: fbUser.email || "",
              bio: "Exploring cinema one frame at a time.",
              avatar: fbUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${fbUser.uid}`,
              isVerified: false,
              isAdmin: true,
              followers: ["u_elena"],
              following: ["u_elena", "u_marcus"],
              favorites: ["m1", "m3", "m4", "m11"]
            };
            await setDoc(profileRef, fallbackProfile);
            setCurrentUser(fallbackProfile);
          }
        } catch (err) {
          console.warn("Profile load notice:", err);
        }
      }
    });
    return () => unsub();
  }, []);

  // Sync user's logs, watchlist, and lists from Firestore when logged in
  useEffect(() => {
    if (!db || !firebaseUser || !currentUser) return;
    const stateRef = doc(db, 'artifacts', appId, 'users', currentUser.uid, 'cinelogData', 'state');
    const unsub = onSnapshot(
      stateRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data.userLogs) setUserLogs(data.userLogs);
          if (data.watchlist) setWatchlist(data.watchlist);
          if (data.customLists) setCustomLists(data.customLists);
        }
      },
      (err) => console.warn("Sync state listener:", err)
    );
    return () => unsub();
  }, [firebaseUser, currentUser]);

  // Sync public reviews from Firestore
  useEffect(() => {
    if (!db || !firebaseUser) return;
    const revCol = collection(db, 'artifacts', appId, 'public', 'data', 'reviews');
    const unsub = onSnapshot(
      query(revCol),
      (snapshot) => {
        if (!snapshot.empty) {
          const remoteReviews = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
          const merged = [...remoteReviews];
          INITIAL_REVIEWS.forEach(seed => {
            if (!merged.some(r => r.id === seed.id)) merged.push(seed);
          });
          merged.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          setReviews(merged);
        }
      },
      (err) => console.warn("Public reviews listener:", err)
    );
    return () => unsub();
  }, [firebaseUser]);

  // Persist user data helper
  const persistUserState = async (nextLogs, nextWatchlist, nextLists) => {
    if (!db || !currentUser) return;
    try {
      const stateRef = doc(db, 'artifacts', appId, 'users', currentUser.uid, 'cinelogData', 'state');
      await setDoc(stateRef, {
        userLogs: nextLogs,
        watchlist: nextWatchlist,
        customLists: nextLists,
        updatedAt: Date.now()
      }, { merge: true });
    } catch (e) {
      console.warn("Save state notice:", e);
    }
  };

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
      if (auth) await signOut(auth);
      if (auth) await signInAnonymously(auth);
    } catch (e) {
      console.warn(e);
    }
    setCurrentUser(null);
    setActiveTab('home');
    setSelectedMovieId(null);
    showToast("Signed out of CineLog");
  };

  // ==========================================================================
  // CORE MOVIE & SOCIAL ACTIONS
  // ==========================================================================
  const toggleWatched = (movieId) => {
    requireAuth(() => {
      const existing = userLogs[movieId] || {};
      const nextWatched = !existing.watched;
      const nextLogs = {
        ...userLogs,
        [movieId]: {
          ...existing,
          watched: nextWatched,
          watchedDate: nextWatched ? new Date().toISOString().slice(0, 10) : existing.watchedDate
        }
      };
      setUserLogs(nextLogs);

      // Automatically remove from watchlist when marked watched
      let nextWatchlist = watchlist;
      if (nextWatched && watchlist.includes(movieId)) {
        nextWatchlist = watchlist.filter(id => id !== movieId);
        setWatchlist(nextWatchlist);
      }
      persistUserState(nextLogs, nextWatchlist, customLists);
      showToast(nextWatched ? "Marked as watched" : "Removed from watched");
    });
  };

  const toggleLikeMovie = (movieId) => {
    requireAuth(() => {
      const existing = userLogs[movieId] || {};
      const nextLiked = !existing.liked;
      const nextLogs = {
        ...userLogs,
        [movieId]: { ...existing, liked: nextLiked }
      };
      setUserLogs(nextLogs);
      persistUserState(nextLogs, watchlist, customLists);
      showToast(nextLiked ? "Added to liked films" : "Removed like");
    });
  };

  const rateMovie = (movieId, newRating) => {
    requireAuth(() => {
      const existing = userLogs[movieId] || {};
      const nextLogs = {
        ...userLogs,
        [movieId]: {
          ...existing,
          watched: true,
          rating: newRating,
          watchedDate: existing.watchedDate || new Date().toISOString().slice(0, 10)
        }
      };
      setUserLogs(nextLogs);
      persistUserState(nextLogs, watchlist, customLists);
      showToast(newRating > 0 ? `Rated ${newRating.toFixed(1)} stars` : "Rating cleared");
    });
  };

  const toggleWatchlist = (movieId) => {
    requireAuth(() => {
      const exists = watchlist.includes(movieId);
      const nextWatchlist = exists
        ? watchlist.filter(id => id !== movieId)
        : [movieId, ...watchlist];
      setWatchlist(nextWatchlist);
      persistUserState(userLogs, nextWatchlist, customLists);
      showToast(exists ? "Removed from Watchlist" : "Added to Watchlist");
    });
  };

  const publishReview = async ({ movieId, rating, text, watchedDate, rewatch }) => {
    if (!currentUser) return;
    const newRev = {
      id: `rev_${Date.now()}`,
      movieId,
      userId: currentUser.uid,
      userName: currentUser.name,
      userHandle: currentUser.username,
      userAvatar: currentUser.avatar,
      rating: rating || 4.0,
      text: text.trim(),
      watchedDate: watchedDate || new Date().toISOString().slice(0, 10),
      rewatch: Boolean(rewatch),
      likes: [],
      comments: [],
      reported: false,
      createdAt: Date.now()
    };

    // Update user logs simultaneously
    const nextLogs = {
      ...userLogs,
      [movieId]: {
        ...(userLogs[movieId] || {}),
        watched: true,
        rating: rating || (userLogs[movieId]?.rating || 4.0),
        watchedDate: newRev.watchedDate
      }
    };
    setUserLogs(nextLogs);

    let nextWatchlist = watchlist;
    if (watchlist.includes(movieId)) {
      nextWatchlist = watchlist.filter(id => id !== movieId);
      setWatchlist(nextWatchlist);
    }
    persistUserState(nextLogs, nextWatchlist, customLists);

    setReviews(prev => [newRev, ...prev]);
    if (db) {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'reviews', newRev.id), newRev);
      } catch (e) {
        console.warn("Firestore review save notice:", e);
      }
    }
    showToast("Review published to CineLog!");
  };

  const toggleLikeReview = async (reviewId) => {
    requireAuth(async () => {
      const uid = currentUser.uid;
      setReviews(prev =>
        prev.map(r => {
          if (r.id !== reviewId) return r;
          const liked = r.likes?.includes(uid);
          const nextLikes = liked
            ? r.likes.filter(id => id !== uid)
            : [...(r.likes || []), uid];
          if (db) {
            updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'reviews', reviewId), {
              likes: nextLikes
            }).catch(() => {});
          }
          return { ...r, likes: nextLikes };
        })
      );
    });
  };

  const addCommentToReview = async (reviewId, commentText) => {
    requireAuth(async () => {
      if (!commentText.trim()) return;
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
          const nextComments = [...(r.comments || []), newComment];
          if (db) {
            updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'reviews', reviewId), {
              comments: nextComments
            }).catch(() => {});
          }
          return { ...r, comments: nextComments };
        })
      );
      showToast("Comment added");
    });
  };

  const reportReview = (reviewId) => {
    requireAuth(() => {
      setReviews(prev => prev.map(r => (r.id === reviewId ? { ...r, reported: true } : r)));
      showToast("Review flagged for moderator review", "info");
    });
  };

  const toggleFollowUser = (targetUid) => {
    requireAuth(() => {
      if (targetUid === currentUser.uid) return;
      const isFollowing = currentUser.following?.includes(targetUid);
      const nextFollowing = isFollowing
        ? currentUser.following.filter(id => id !== targetUid)
        : [...(currentUser.following || []), targetUid];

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
      if (db) {
        setDoc(doc(db, 'artifacts', appId, 'users', currentUser.uid, 'profile', 'main'), updatedUser, { merge: true }).catch(() => {});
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
    <div className="min-h-screen bg-[#14181C] text-[#E1E7EF] font-sans selection:bg-[#00E054] selection:text-[#14181C]">
      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-[#14181C]/95 backdrop-blur-md border-b border-[#2C3440]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-6">
            <button
              onClick={() => {
                setSelectedMovieId(null);
                setViewedProfileUid(null);
                setActiveTab('home');
              }}
              className="focus:outline-none"
              aria-label="CineLog Home"
            >
              <CineLogLogo size="md" />
            </button>

            {/* Primary Nav Links */}
            <nav className="hidden md:flex items-center gap-1">
              {[
                { id: 'home', label: 'Home', icon: Home },
                { id: 'discover', label: 'Films', icon: Compass },
                { id: 'social', label: 'Activity', icon: Activity },
                { id: 'stats', label: 'Stats', icon: BarChart3 }
              ].map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id && !selectedMovieId && !viewedProfileUid;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedMovieId(null);
                      setViewedProfileUid(null);
                      setActiveTab(item.id);
                    }}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
                      isActive
                        ? 'bg-[#242C34] text-[#00E054]'
                        : 'text-[#9AB] hover:text-white hover:bg-[#1C2228]'
                    }`}
                  >
                    <Icon size={14} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Quick Search Bar */}
          <div className="hidden sm:flex items-center flex-1 max-w-xs relative">
            <Search size={15} className="absolute left-3 text-[#678]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab !== 'discover') {
                  setSelectedMovieId(null);
                  setActiveTab('discover');
                }
              }}
              placeholder="Search films, directors, cast..."
              className="w-full bg-[#242C34] text-sm text-white placeholder-[#678] pl-9 pr-8 py-1.5 rounded-full border border-[#2C3440] focus:border-[#00E054] focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 text-[#678] hover:text-white"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Right Actions: AI Bot, Log CTA, Auth */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setAiOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#00E054]/20 to-[#FACC15]/20 border border-[#00E054]/40 text-[#00E054] hover:border-[#00E054] text-xs font-bold transition-all"
              title="Open CineBot AI Movie Assistant"
            >
              <Sparkles size={14} className="text-[#FACC15]" />
              <span className="hidden lg:inline">CineBot AI</span>
            </button>

            {currentUser ? (
              <>
                <button
                  onClick={() => setLogModalMovie(movies[0])}
                  className="hidden sm:flex items-center gap-1.5 bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-xs uppercase tracking-wider px-3.5 py-2 rounded-lg shadow-lg shadow-[#00E054]/10 transition-all"
                >
                  <Plus size={15} strokeWidth={3} />
                  Log
                </button>

                {/* User Dropdown Menu */}
                <UserNavDropdown
                  user={currentUser}
                  onNavigate={(tab) => {
                    setSelectedMovieId(null);
                    setViewedProfileUid(null);
                    setActiveTab(tab);
                  }}
                  onOpenSettings={() => setApiSettingsOpen(true)}
                  onLogout={handleLogout}
                />
              </>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setAuthModalOpen(true);
                  }}
                  className="px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#9AB] hover:text-white transition-colors"
                >
                  Log In
                </button>
                <button
                  onClick={() => {
                    setAuthMode('signup');
                    setAuthModalOpen(true);
                  }}
                  className="px-4 py-1.5 rounded-lg bg-[#00E054] hover:bg-[#00c449] text-[#14181C] text-xs font-extrabold uppercase tracking-wider transition-colors"
                >
                  Sign Up
                </button>
              </div>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-[#9AB] hover:text-white"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#1C2228] border-b border-[#2C3440] px-4 py-3 space-y-2">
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
                { id: 'social', label: 'Social Feed' },
                { id: 'stats', label: 'Statistics' },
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
            </div>
          </div>
        )}
      </header>

      {/* MAIN CONTENT ROUTER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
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
              requireAuth(() => {
                const nextLists = customLists.map(l => {
                  if (l.id !== listId) return l;
                  const exists = l.movieIds.includes(selectedMovie.id);
                  return {
                    ...l,
                    movieIds: exists ? l.movieIds : [...l.movieIds, selectedMovie.id]
                  };
                });
                setCustomLists(nextLists);
                persistUserState(userLogs, watchlist, nextLists);
                showToast("Added film to custom list");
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
            onUpdateProfile={(updates) => {
              const updated = { ...currentUser, ...updates };
              setCurrentUser(updated);
              if (db) {
                setDoc(doc(db, 'artifacts', appId, 'users', currentUser.uid, 'profile', 'main'), updated, { merge: true }).catch(() => {});
              }
              showToast("Profile updated");
            }}
            onToggleWatchlist={toggleWatchlist}
            onToggleWatched={toggleWatched}
            onCreateList={(title, desc) => {
              const nextLists = [
                ...customLists,
                { id: `cl_${Date.now()}`, title, description: desc, movieIds: [] }
              ];
              setCustomLists(nextLists);
              persistUserState(userLogs, watchlist, nextLists);
              showToast("Custom list created");
            }}
            onDeleteList={(listId) => {
              const nextLists = customLists.filter(l => l.id !== listId);
              setCustomLists(nextLists);
              persistUserState(userLogs, watchlist, nextLists);
              showToast("List removed");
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
        ) : activeTab === 'stats' ? (
          <StatsDashboardPage
            movies={movies}
            userLogs={userLogs}
            reviews={reviews.filter(r => r.userId === currentUser?.uid)}
            currentUser={currentUser}
            onOpenLogin={() => {
              setAuthMode('login');
              setAuthModalOpen(true);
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
            onSelectMovie={(id) => setSelectedMovieId(id)}
            onToggleFollow={() => {}}
            onUpdateProfile={(updates) => {
              if (!currentUser) return;
              const updated = { ...currentUser, ...updates };
              setCurrentUser(updated);
              if (db) {
                setDoc(doc(db, 'artifacts', appId, 'users', currentUser.uid, 'profile', 'main'), updated, { merge: true }).catch(() => {});
              }
              showToast("Profile updated");
            }}
            onToggleWatchlist={toggleWatchlist}
            onToggleWatched={toggleWatched}
            onCreateList={(title, desc) => {
              const nextLists = [
                ...customLists,
                { id: `cl_${Date.now()}`, title, description: desc, movieIds: [] }
              ];
              setCustomLists(nextLists);
              persistUserState(userLogs, watchlist, nextLists);
              showToast("Custom list created");
            }}
            onDeleteList={(listId) => {
              const nextLists = customLists.filter(l => l.id !== listId);
              setCustomLists(nextLists);
              persistUserState(userLogs, watchlist, nextLists);
              showToast("List removed");
            }}
          />
        ) : null}
      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#2C3440] bg-[#101417] py-10 px-4 sm:px-6 text-xs text-[#678]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CineLogLogo size="sm" />
            <span>•</span>
            <span className="text-[#9AB]">Discover. Watch. Rate. Review.</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button onClick={() => setActiveTab('discover')} className="hover:text-white">Films</button>
            <button onClick={() => setActiveTab('social')} className="hover:text-white">Members</button>
            <button onClick={() => setAiOpen(true)} className="hover:text-white">CineBot AI</button>
            <button onClick={() => setApiSettingsOpen(true)} className="hover:text-white">TMDB & API Settings</button>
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
          auth={auth}
          db={db}
          appId={appId}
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
          currentUser={currentUser}
          onClose={() => setAiOpen(false)}
          onSelectMovie={(id) => {
            setAiOpen(false);
            setSelectedMovieId(id);
          }}
          onAddWatchlist={toggleWatchlist}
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
              CineLog includes a built-in curated catalog of iconic and contemporary films out-of-the-box. Optionally enter a TMDB v3 API Key below to expand live search results dynamically.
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
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#242C34] border border-[#00E054] text-white px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-2 text-xs font-bold animate-bounce">
          <CheckCircle2 size={16} className="text-[#00E054]" />
          {toast.message}
        </div>
      )}
    </div>
  );
}

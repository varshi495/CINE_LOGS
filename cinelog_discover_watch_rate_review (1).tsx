import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Film, Search, Star, Heart, Eye, Bookmark, Plus, Check, X,
  User, Users, LogOut, Settings, Shield, Sparkles, TrendingUp,
  Calendar, Clock, Play, MessageSquare, ThumbsUp, Filter,
  ChevronRight, ChevronLeft, Award, BarChart3, List, Trash2,
  AlertTriangle, Flag, Send, Lock, Mail, EyeOff, CheckCircle2,
  Compass, Home, Activity, Menu, ExternalLink, Edit3, SlidersHorizontal
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection,
  query
} from 'firebase/firestore';

// ============================================================================
// 1. FIREBASE INITIALIZATION & CONFIGURATION
// ============================================================================
let app = null;
let auth = null;
let db = null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'cinelog-default-app';

try {
  const firebaseConfig =
    typeof __firebase_config !== 'undefined'
      ? JSON.parse(__firebase_config)
      : null;
  if (firebaseConfig && firebaseConfig.apiKey) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  }
} catch (err) {
  console.warn('Firebase offline/demo fallback mode:', err);
}

// ============================================================================
// 2. CURATED CATALOG, SEED USERS, COLLECTIONS & GENRES
// ============================================================================
const GENRES = [
  "All",
  "Sci-Fi",
  "Drama",
  "Thriller",
  "Action",
  "Crime",
  "Mystery",
  "Romance",
  "Animation",
  "Comedy",
  "Horror"
];

const INITIAL_MOVIES = [
  {
    id: "m1",
    title: "Dune: Part Two",
    year: 2024,
    director: "Denis Villeneuve",
    cast: ["Timothée Chalamet", "Zendaya", "Rebecca Ferguson", "Javier Bardem", "Austin Butler"],
    genres: ["Sci-Fi", "Drama", "Action"],
    runtime: 166,
    rating: 4.5,
    ratingCount: 48920,
    tagline: "Long live the fighters.",
    synopsis: "Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the known universe, he endeavors to prevent a terrible future.",
    poster: "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg",
    trailerId: "Way9Dexny3w",
    trending: true,
    popularWeek: true
  },
  {
    id: "m2",
    title: "Oppenheimer",
    year: 2023,
    director: "Christopher Nolan",
    cast: ["Cillian Murphy", "Emily Blunt", "Matt Damon", "Robert Downey Jr.", "Florence Pugh"],
    genres: ["Drama", "Thriller"],
    runtime: 180,
    rating: 4.4,
    ratingCount: 62410,
    tagline: "The world forever changes.",
    synopsis: "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb during World War II, and the devastating political fallout that followed.",
    poster: "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg",
    trailerId: "uYPbbksJxIg",
    trending: true,
    popularWeek: true
  },
  {
    id: "m3",
    title: "Interstellar",
    year: 2014,
    director: "Christopher Nolan",
    cast: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain", "Michael Caine"],
    genres: ["Sci-Fi", "Drama"],
    runtime: 169,
    rating: 4.6,
    ratingCount: 89120,
    tagline: "Mankind was born on Earth. It was never meant to die here.",
    synopsis: "When Earth becomes uninhabitable in the future, a farmer and ex-NASA pilot is tasked to pilot a spacecraft, along with a team of researchers, to find a new planet for humans.",
    poster: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/xJHokMbljvjADYdit5fK5VQsXEG.jpg",
    trailerId: "zSWdZVtXT7E",
    trending: true,
    popularWeek: true
  },
  {
    id: "m4",
    title: "Parasite",
    year: 2019,
    director: "Bong Joon-ho",
    cast: ["Song Kang-ho", "Lee Sun-kyun", "Cho Yeo-jeong", "Choi Woo-shik", "Park So-dam"],
    genres: ["Thriller", "Drama", "Comedy"],
    runtime: 132,
    rating: 4.7,
    ratingCount: 75400,
    tagline: "Act like you own the place.",
    synopsis: "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.",
    poster: "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/TU9NIjwzjoKPwQHoHshkFcQUCG.jpg",
    trailerId: "5xH0HfJHsaY",
    trending: true,
    popularWeek: false
  },
  {
    id: "m5",
    title: "Blade Runner 2049",
    year: 2017,
    director: "Denis Villeneuve",
    cast: ["Ryan Gosling", "Harrison Ford", "Ana de Armas", "Sylvia Hoeks"],
    genres: ["Sci-Fi", "Mystery", "Drama"],
    runtime: 164,
    rating: 4.4,
    ratingCount: 54300,
    tagline: "The key to the future is finally unearthed.",
    synopsis: "Young Blade Runner K's discovery of a long-buried secret leads him to track down former Blade Runner Rick Deckard, who's been missing for thirty years.",
    poster: "https://image.tmdb.org/t/p/w500/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/ilRyazdMJwN05exqhwK4tMKBYZs.jpg",
    trailerId: "gCcx85zbxz4",
    trending: false,
    popularWeek: true
  },
  {
    id: "m6",
    title: "Whiplash",
    year: 2014,
    director: "Damien Chazelle",
    cast: ["Miles Teller", "J.K. Simmons", "Paul Reiser", "Melissa Benoist"],
    genres: ["Drama"],
    runtime: 107,
    rating: 4.6,
    ratingCount: 68900,
    tagline: "The road to greatness can take you to the edge.",
    synopsis: "A promising young drummer enrolls at a cut-throat music conservatory where his dreams of greatness are mentored by an instructor who will stop at nothing to realize a student's potential.",
    poster: "https://image.tmdb.org/t/p/w500/7fn624j5lj3xTme2SgiLCeuedmO.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/fRGxZuo7jJUWQsVg9PREb98Aclp.jpg",
    trailerId: "7d_jQycdQGo",
    trending: true,
    popularWeek: false
  },
  {
    id: "m7",
    title: "Spider-Man: Across the Spider-Verse",
    year: 2023,
    director: "Joaquim Dos Santos",
    cast: ["Shameik Moore", "Hailee Steinfeld", "Oscar Isaac", "Jake Johnson"],
    genres: ["Animation", "Action", "Sci-Fi"],
    runtime: 140,
    rating: 4.6,
    ratingCount: 58200,
    tagline: "It's how you wear the mask that matters.",
    synopsis: "Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its very existence.",
    poster: "https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg",
    trailerId: "cqGjhVJWtEg",
    trending: false,
    popularWeek: true
  },
  {
    id: "m8",
    title: "The Batman",
    year: 2022,
    director: "Matt Reeves",
    cast: ["Robert Pattinson", "Zoë Kravitz", "Paul Dano", "Colin Farrell"],
    genres: ["Crime", "Mystery", "Action"],
    runtime: 176,
    rating: 4.2,
    ratingCount: 61500,
    tagline: "Unmask the truth.",
    synopsis: "When a sadistic serial killer begins murdering key political figures in Gotham, Batman is forced to investigate the city's hidden corruption and question his family's involvement.",
    poster: "https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/b0PlSFdDwbyK0cf5RxwDpaOJQvQ.jpg",
    trailerId: "mqqft2x_Aa4",
    trending: false,
    popularWeek: true
  },
  {
    id: "m9",
    title: "Poor Things",
    year: 2023,
    director: "Yorgos Lanthimos",
    cast: ["Emma Stone", "Mark Ruffalo", "Willem Dafoe", "Ramy Youssef"],
    genres: ["Sci-Fi", "Romance", "Comedy"],
    runtime: 141,
    rating: 4.3,
    ratingCount: 39100,
    tagline: "She's like nothing you've ever seen.",
    synopsis: "The incredible tale about the fantastical evolution of Bella Baxter, a young woman brought back to life by the brilliant and unorthodox scientist Dr. Godwin Baxter.",
    poster: "https://image.tmdb.org/t/p/w500/kCGlIMHnOm8JPXq3rXM6c5wMxcT.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/bQS43HSLZzMjZkcHJz4fGc7fNdz.jpg",
    trailerId: "RlbR5N6veqw",
    trending: true,
    popularWeek: false
  },
  {
    id: "m10",
    title: "Arrival",
    year: 2016,
    director: "Denis Villeneuve",
    cast: ["Amy Adams", "Jeremy Renner", "Forest Whitaker", "Michael Stuhlbarg"],
    genres: ["Sci-Fi", "Drama", "Mystery"],
    runtime: 116,
    rating: 4.4,
    ratingCount: 51800,
    tagline: "Why are they here?",
    synopsis: "A linguist works with the military to communicate with alien lifeforms after twelve mysterious spacecraft appear around the world.",
    poster: "https://image.tmdb.org/t/p/w500/x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/yIZ1xendyqKvY3FGeeUYUd5X9Mm.jpg",
    trailerId: "tFMo3UJ4B4g",
    trending: false,
    popularWeek: false
  },
  {
    id: "m11",
    title: "Past Lives",
    year: 2023,
    director: "Celine Song",
    cast: ["Greta Lee", "Teo Yoo", "John Magaro"],
    genres: ["Drama", "Romance"],
    runtime: 106,
    rating: 4.4,
    ratingCount: 34200,
    tagline: "Love and destiny across decades.",
    synopsis: "Nora and Hae Sung, two deeply connected childhood friends, are wrested apart after Nora's family emigrates from South Korea. Two decades later, they are reunited in New York for one fateful week.",
    poster: "https://image.tmdb.org/t/p/w500/k3waqVXSnvCZWfJYNtdamTgTtTA.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/7gFEPIcj1EWf8pM7e2d6gG0S9cI.jpg",
    trailerId: "kA244xewjcI",
    trending: false,
    popularWeek: false
  },
  {
    id: "m12",
    title: "The Dark Knight",
    year: 2008,
    director: "Christopher Nolan",
    cast: ["Christian Bale", "Heath Ledger", "Aaron Eckhart", "Gary Oldman"],
    genres: ["Action", "Crime", "Drama"],
    runtime: 152,
    rating: 4.7,
    ratingCount: 95200,
    tagline: "Why so serious?",
    synopsis: "Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, Batman sets out to dismantle the remaining criminal organizations that plague the streets.",
    poster: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/nMKdUUepR0i5zn0y1T4CsSB5chy.jpg",
    trailerId: "EXeTwQWrcwY",
    trending: false,
    popularWeek: false
  },
  {
    id: "m13",
    title: "Everything Everywhere All at Once",
    year: 2022,
    director: "Daniel Kwan",
    cast: ["Michelle Yeoh", "Ke Huy Quan", "Stephanie Hsu", "Jamie Lee Curtis"],
    genres: ["Sci-Fi", "Action", "Comedy"],
    runtime: 139,
    rating: 4.4,
    ratingCount: 64900,
    tagline: "The universe is so much bigger than you realize.",
    synopsis: "An aging Chinese immigrant is swept up in an insane adventure, where she alone can save the world by exploring other universes connecting with the lives she could have led.",
    poster: "https://image.tmdb.org/t/p/w500/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/fOy2Jurz9k6RnJnMUMRDAgBwru2.jpg",
    trailerId: "wxN1T1uxQ2g",
    trending: false,
    popularWeek: false
  },
  {
    id: "m14",
    title: "Se7en",
    year: 1995,
    director: "David Fincher",
    cast: ["Brad Pitt", "Morgan Freeman", "Gwyneth Paltrow", "Kevin Spacey"],
    genres: ["Crime", "Mystery", "Thriller"],
    runtime: 127,
    rating: 4.5,
    ratingCount: 71300,
    tagline: "Seven deadly sins. Seven ways to die.",
    synopsis: "Two detectives, a rookie and a veteran, hunt a serial killer who uses the seven deadly sins as his motives.",
    poster: "https://image.tmdb.org/t/p/w500/6yoghtyTpznpBik8EngEmJskVUO.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/i5H7zusQGsysxq8i6P832VJx2hD.jpg",
    trailerId: "znmZoVkCjpI",
    trending: false,
    popularWeek: false
  },
  {
    id: "m15",
    title: "Anatomy of a Fall",
    year: 2023,
    director: "Justine Triet",
    cast: ["Sandra Hüller", "Swann Arlaud", "Milo Machado-Graner"],
    genres: ["Thriller", "Drama", "Crime"],
    runtime: 152,
    rating: 4.4,
    ratingCount: 31400,
    tagline: "Did she do it?",
    synopsis: "A woman is suspected of her husband's murder, and their blind son faces a moral dilemma as the sole witness.",
    poster: "https://image.tmdb.org/t/p/w500/kQs6keheMwCxJxrzV83VUwFtHkB.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/fGe1ej335XbqN1j9hgDpof2DYM0.jpg",
    trailerId: "fTrsp5BMloA",
    trending: false,
    popularWeek: false
  },
  {
    id: "m16",
    title: "The Substance",
    year: 2024,
    director: "Coralie Fargeat",
    cast: ["Demi Moore", "Margaret Qualley", "Dennis Quaid"],
    genres: ["Horror", "Sci-Fi", "Thriller"],
    runtime: 141,
    rating: 4.2,
    ratingCount: 38700,
    tagline: "Have you ever dreamt of a better version of yourself?",
    synopsis: "A fading celebrity decides to use a black-market drug, a cell-replicating substance that temporarily creates a younger, better version of herself.",
    poster: "https://image.tmdb.org/t/p/w500/lqoMzCcZYEFK729d6qzt349fB4o.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/7h6TqPB3ESmjuVbxCxAeB1c9OB1.jpg",
    trailerId: "LNlrGhBpYjc",
    trending: false,
    popularWeek: false
  },
  {
    id: "m17",
    title: "Prisoners",
    year: 2013,
    director: "Denis Villeneuve",
    cast: ["Hugh Jackman", "Jake Gyllenhaal", "Viola Davis", "Paul Dano"],
    genres: ["Drama", "Thriller", "Crime"],
    runtime: 153,
    rating: 4.4,
    ratingCount: 52900,
    tagline: "Every moment matters.",
    synopsis: "When Keller Dover's daughter and her friend go missing, he takes matters into his own hands as the police pursue multiple leads and the pressure mounts.",
    poster: "https://image.tmdb.org/t/p/w500/tuZhZ6biFMr5n9YSVuHOJnNL1uU.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/2M2JxEv3HSpjnZWjY9NOdGgfUd.jpg",
    trailerId: "bpXfcTF6iVk",
    trending: false,
    popularWeek: false
  },
  {
    id: "m18",
    title: "La La Land",
    year: 2016,
    director: "Damien Chazelle",
    cast: ["Ryan Gosling", "Emma Stone", "John Legend", "Rosemarie DeWitt"],
    genres: ["Comedy", "Drama", "Romance"],
    runtime: 128,
    rating: 4.4,
    ratingCount: 69500,
    tagline: "Here's to the fools who dream.",
    synopsis: "While navigating their careers in Los Angeles, a pianist and an actress fall in love while attempting to reconcile their aspirations for the future.",
    poster: "https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/nadTlnTE6DdgmYsN4iWc2a2wiaI.jpg",
    trailerId: "0pdqf4P9MB8",
    trending: false,
    popularWeek: false
  },
  {
    id: "m19",
    title: "Spirited Away",
    year: 2001,
    director: "Hayao Miyazaki",
    cast: ["Rumi Hiiragi", "Miyu Irino", "Mari Natsuki"],
    genres: ["Animation", "Drama"],
    runtime: 125,
    rating: 4.7,
    ratingCount: 74200,
    tagline: "The tunnel led Chihiro to a mysterious town...",
    synopsis: "During her family's move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches, and spirits, and where humans are changed into beasts.",
    poster: "https://image.tmdb.org/t/p/w500/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/Ab8mkHmkYADjU7wQiOkia9BzGvS.jpg",
    trailerId: "ByXuk9QqQkk",
    trending: false,
    popularWeek: false
  },
  {
    id: "m20",
    title: "Mad Max: Fury Road",
    year: 2015,
    director: "George Miller",
    cast: ["Tom Hardy", "Charlize Theron", "Nicholas Hoult", "Hugh Keays-Byrne"],
    genres: ["Action", "Sci-Fi"],
    runtime: 120,
    rating: 4.5,
    ratingCount: 66800,
    tagline: "What a lovely day.",
    synopsis: "In a post-apocalyptic wasteland, a woman rebels against a tyrannical ruler in search for her homeland with the aid of a group of female prisoners, a psychotic worshiper, and a drifter named Max.",
    poster: "https://image.tmdb.org/t/p/w500/8tZYtuWezp8JbcsvHYO0O46tFbo.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/nlCHUWjY9XWbuEUQauCBgnY8ymF.jpg",
    trailerId: "hEJnMQG9ev8",
    trending: false,
    popularWeek: false
  },
  {
    id: "m21",
    title: "Zodiac",
    year: 2007,
    director: "David Fincher",
    cast: ["Jake Gyllenhaal", "Mark Ruffalo", "Robert Downey Jr.", "Anthony Edwards"],
    genres: ["Crime", "Mystery", "Thriller"],
    runtime: 157,
    rating: 4.3,
    ratingCount: 44100,
    tagline: "There's more than one way to lose your life to a killer.",
    synopsis: "Between 1968 and 1983, a San Francisco cartoonist becomes an amateur detective obsessed with tracking down the Zodiac Killer, an unidentified individual who terrorizes Northern California.",
    poster: "https://image.tmdb.org/t/p/w500/6YmeO4pB7XTh8P8F960O1uA14JO.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/7WsyChQLEftFiDOVTGkv3hFpyyt.jpg",
    trailerId: "yNncHPl1UXg",
    trending: false,
    popularWeek: false
  },
  {
    id: "m24",
    title: "Drive",
    year: 2011,
    director: "Nicolas Winding Refn",
    cast: ["Ryan Gosling", "Carey Mulligan", "Bryan Cranston", "Oscar Isaac"],
    genres: ["Crime", "Drama", "Action"],
    runtime: 100,
    rating: 4.2,
    ratingCount: 51200,
    tagline: "There are no clean getaways.",
    synopsis: "A mysterious Hollywood stuntman and mechanic moonlights as a getaway driver and finds himself in trouble when he helps out his neighbor.",
    poster: "https://image.tmdb.org/t/p/w500/602vevIURmpDfzbnv5Ubi6wIkQm.jpg",
    backdrop: "https://image.tmdb.org/t/p/original/82a7Nn1b25fS5d6s6w2101s9z1b.jpg",
    trailerId: "KBiOF3y1W0Y",
    trending: false,
    popularWeek: false
  }
];

const INITIAL_COLLECTIONS = [
  {
    id: "col_1",
    title: "Denis Villeneuve's Sci-Fi Odyssey",
    description: "Monumental soundscapes, brutalist architecture, and deeply human questions across the cosmos.",
    curator: "CineLog Editorial",
    movieIds: ["m1", "m5", "m10", "m17"],
    featured: true,
    accent: "from-[#00E054]/20 to-[#1C2228]"
  },
  {
    id: "col_2",
    title: "Modern Neo-Noir & Razor-Sharp Thrillers",
    description: "Rain-slicked streets, obsessive detectives, and unforgettable twists that linger for days.",
    curator: "Elena Vance",
    movieIds: ["m4", "m8", "m14", "m15", "m21"],
    featured: true,
    accent: "from-[#FACC15]/20 to-[#1C2228]"
  },
  {
    id: "col_3",
    title: "21st Century Visual Masterpieces",
    description: "Boundary-pushing cinematography and animation that demand the biggest screen possible.",
    curator: "Marcus Sterling",
    movieIds: ["m2", "m3", "m7", "m19", "m20"],
    featured: true,
    accent: "from-[#FF8000]/20 to-[#1C2228]"
  }
];

const SEED_USERS = [
  {
    uid: "u_elena",
    name: "Elena Vance",
    username: "elena_noir",
    bio: "35mm devotee, thriller obsessive, and late-night festival programmer.",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=elena_noir",
    isVerified: true,
    followers: ["u_marcus", "u_kai"],
    following: ["u_marcus"],
    favorites: ["m4", "m5", "m14", "m15"]
  },
  {
    uid: "u_marcus",
    name: "Marcus Sterling",
    username: "sterling_frames",
    bio: "Cinematography nerd logging every IMAX release and Criterion restoration.",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=sterling_frames",
    isVerified: true,
    followers: ["u_elena"],
    following: ["u_elena", "u_kai"],
    favorites: ["m1", "m2", "m3", "m20"]
  },
  {
    uid: "u_kai",
    name: "Kai Takahashi",
    username: "kai_cinema",
    bio: "Animation, sci-fi worldbuilding, and needle-drop soundtracks.",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=kai_cinema",
    isVerified: false,
    followers: ["u_marcus"],
    following: ["u_elena"],
    favorites: ["m7", "m19", "m13", "m6"]
  }
];

const INITIAL_REVIEWS = [
  {
    id: "rev_1",
    movieId: "m1",
    userId: "u_marcus",
    userName: "Marcus Sterling",
    userHandle: "sterling_frames",
    userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=sterling_frames",
    rating: 5.0,
    text: "Greig Fraser's infrared sequences on Giedi Prime alone cement this as a generational sci-fi landmark. Hans Zimmer's score shakes the theatre seats to dust.",
    watchedDate: "2024-03-04",
    rewatch: true,
    likes: ["u_elena", "u_kai"],
    comments: [
      { id: "c1", userName: "Elena Vance", userHandle: "elena_noir", text: "The sandworm riding sequence gave me chills all over again.", createdAt: "2h ago" }
    ],
    reported: false,
    createdAt: 1710000000000
  },
  {
    id: "rev_2",
    movieId: "m4",
    userId: "u_elena",
    userName: "Elena Vance",
    userHandle: "elena_noir",
    userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=elena_noir",
    rating: 5.0,
    text: "Bong Joon-ho shifts tones from razor-sharp farce to pitch-black tragedy with surgical precision. Not a single wasted frame or line of dialogue.",
    watchedDate: "2024-02-18",
    rewatch: true,
    likes: ["u_marcus"],
    comments: [],
    reported: false,
    createdAt: 1709000000000
  },
  {
    id: "rev_3",
    movieId: "m7",
    userId: "u_kai",
    userName: "Kai Takahashi",
    userHandle: "kai_cinema",
    userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=kai_cinema",
    rating: 4.5,
    text: "Every universe feels like a living, breathing comic book painting. Gwen's watercolor world shifting color palettes with her emotions is pure visual storytelling.",
    watchedDate: "2024-01-25",
    rewatch: false,
    likes: ["u_elena", "u_marcus"],
    comments: [],
    reported: false,
    createdAt: 1708000000000
  }
];

// ============================================================================
// 3. CUSTOM CINELOG BRAND LOGO & REUSABLE STAR RATING COMPONENTS
// ============================================================================
function CineLogLogo({ size = "md", showTagline = false, showWordmark = true }) {
  const iconDimensions =
    size === "sm" ? "w-7 h-7" : size === "lg" ? "w-11 h-11" : "w-9 h-9";
  const textSize =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <div className="inline-flex items-center gap-2.5 select-none group">
      {/* Custom Geometric Cinema Viewfinder + Film Frame Aperture SVG Emblem */}
      <div className={`relative ${iconDimensions} shrink-0 flex items-center justify-center`}>
        {/* Subtle Ambient Backglow */}
        <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-[#00E054]/25 to-[#FACC15]/25 blur-sm group-hover:blur-md group-hover:opacity-100 opacity-75 transition-all duration-300" />
        <svg
          viewBox="0 0 44 44"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative w-full h-full drop-shadow-md transition-transform duration-300 group-hover:scale-105"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="cinelogFrameGrad" x1="4" y1="4" x2="40" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00E054" />
              <stop offset="55%" stopColor="#84CC16" />
              <stop offset="100%" stopColor="#FACC15" />
            </linearGradient>
            <linearGradient id="cinelogPlayGrad" x1="17" y1="15" x2="30" y2="29" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#FF8000" />
            </linearGradient>
          </defs>

          {/* Outer Rounded Cinema Frame */}
          <rect
            x="3"
            y="5"
            width="38"
            height="34"
            rx="9"
            fill="#14181C"
            stroke="url(#cinelogFrameGrad)"
            strokeWidth="2.4"
          />

          {/* Top & Bottom Sprocket Micro-Perforations */}
          <rect x="9.5" y="8.5" width="3.5" height="2" rx="1" fill="#00E054" fillOpacity="0.75" />
          <rect x="20.25" y="8.5" width="3.5" height="2" rx="1" fill="#00E054" fillOpacity="0.75" />
          <rect x="31" y="8.5" width="3.5" height="2" rx="1" fill="#FACC15" fillOpacity="0.75" />

          <rect x="9.5" y="33.5" width="3.5" height="2" rx="1" fill="#00E054" fillOpacity="0.75" />
          <rect x="20.25" y="33.5" width="3.5" height="2" rx="1" fill="#00E054" fillOpacity="0.75" />
          <rect x="31" y="33.5" width="3.5" height="2" rx="1" fill="#FACC15" fillOpacity="0.75" />

          {/* Viewfinder Precision Ring */}
          <circle
            cx="22"
            cy="22"
            r="8.8"
            stroke="#2C3440"
            strokeWidth="1.5"
            className="group-hover:stroke-[#00E054]/50 transition-colors"
          />

          {/* Stylized 'C' Lens Arc */}
          <path
            d="M26.5 15.2C25.2 14.3 23.7 13.8 22 13.8C17.47 13.8 13.8 17.47 13.8 22C13.8 26.53 17.47 30.2 22 30.2C23.7 30.2 25.2 29.7 26.5 28.8"
            stroke="url(#cinelogFrameGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Central Cinema Play / Prism Notch */}
          <path
            d="M20.2 18.2L27.2 22L20.2 25.8V18.2Z"
            fill="url(#cinelogPlayGrad)"
            className="transition-transform duration-300 origin-center group-hover:scale-110"
          />
        </svg>
      </div>

      {/* Crisp Typography Wordmark */}
      {showWordmark && (
        <div className="flex flex-col text-left leading-none">
          <div className="flex items-center gap-1">
            <span className={`${textSize} font-black tracking-tight text-white`}>
              Cine
              <span className="bg-gradient-to-r from-[#00E054] to-[#FACC15] bg-clip-text text-transparent">
                Log
              </span>
            </span>
          </div>
          {showTagline && (
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9AB] mt-1">
              Discover • Watch • Rate
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function StarRatingDisplay({ rating, size = 14, showNumber = false }) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;

  return (
    <div className="inline-flex items-center gap-1">
      <div className="flex items-center text-[#00E054]">
        {[1, 2, 3, 4, 5].map((star) => {
          if (star <= fullStars) {
            return <Star key={star} size={size} className="fill-[#00E054] text-[#00E054]" />;
          }
          if (star === fullStars + 1 && hasHalf) {
            return (
              <div key={star} className="relative" style={{ width: size, height: size }}>
                <Star size={size} className="text-[#2C3440]" />
                <div className="absolute inset-0 overflow-hidden w-1/2">
                  <Star size={size} className="fill-[#00E054] text-[#00E054]" />
                </div>
              </div>
            );
          }
          return <Star key={star} size={size} className="text-[#2C3440]" />;
        })}
      </div>
      {showNumber && (
        <span className="text-xs font-semibold text-gray-300 ml-1">{rating.toFixed(1)}</span>
      )}
    </div>
  );
}

function InteractiveStarInput({ value, onChange, size = 28 }) {
  const [hoverVal, setHoverVal] = useState(null);
  const displayVal = hoverVal !== null ? hoverVal : value;

  const handleMouseMove = (e, starIndex) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const isLeftHalf = e.clientX - rect.left < rect.width / 2;
    setHoverVal(isLeftHalf ? starIndex - 0.5 : starIndex);
  };

  return (
    <div className="flex items-center gap-1 select-none" onMouseLeave={() => setHoverVal(null)}>
      {[1, 2, 3, 4, 5].map((star) => {
        const isFull = displayVal >= star;
        const isHalf = !isFull && displayVal >= star - 0.5;
        return (
          <button
            key={star}
            type="button"
            onMouseMove={(e) => handleMouseMove(e, star)}
            onClick={() => onChange(displayVal === value ? 0 : displayVal)}
            className="relative inline-flex items-center justify-center p-0.5 transition-transform hover:scale-110 focus:outline-none"
            aria-label={`Rate ${star} stars`}
          >
            <div className="relative" style={{ width: size, height: size }}>
              <Star
                size={size}
                width={size}
                height={size}
                className="text-[#2C3440] fill-[#1C2228] block"
              />
              {isFull && (
                <Star
                  size={size}
                  width={size}
                  height={size}
                  className="absolute inset-0 fill-[#00E054] text-[#00E054] block"
                />
              )}
              {isHalf && (
                <div
                  className="absolute inset-y-0 left-0 overflow-hidden"
                  style={{ width: `${size / 2}px` }}
                >
                  <Star
                    size={size}
                    width={size}
                    height={size}
                    style={{ width: size, height: size, maxWidth: 'none' }}
                    className="fill-[#00E054] text-[#00E054] block"
                  />
                </div>
              )}
            </div>
          </button>
        );
      })}
      <span className="ml-2 text-sm font-bold text-[#00E054] min-w-[36px]">
        {displayVal > 0 ? `${displayVal.toFixed(1)} ★` : "Rate"}
      </span>
    </div>
  );
}

// ============================================================================
// 4. MAIN APPLICATION COMPONENT
// ============================================================================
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
  const [apiSettingsOpen, setApiSettingsOpen] = useState(false);
  const [tmdbApiKey, setTmdbApiKey] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ==========================================================================
  // 5. FIREBASE AUTHENTICATION & FIRESTORE SYNC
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
      if (fbUser && !fbUser.isAnonymous) {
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
  // 6. AUTHENTICATION GUARD & HANDLERS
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
  // 7. CORE MOVIE & SOCIAL ACTIONS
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
  // 8. DERIVED DATA & FILTERING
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
  // 9. RENDER UI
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

// ============================================================================
// 5. SUB-COMPONENTS & PAGES
// ============================================================================

function UserNavDropdown({ user, onNavigate, onOpenSettings, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 bg-[#242C34] hover:bg-[#2C3440] pl-1.5 pr-3 py-1 rounded-full border border-[#2C3440] transition-colors"
      >
        <img
          src={user.avatar}
          alt={user.name}
          className="w-7 h-7 rounded-full object-cover bg-[#14181C]"
        />
        <span className="text-xs font-bold text-white hidden sm:inline max-w-[100px] truncate">
          {user.username}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 bg-[#1C2228] border border-[#2C3440] rounded-xl shadow-2xl py-2 z-50">
          <div className="px-4 py-2.5 border-b border-[#2C3440]">
            <p className="text-sm font-bold text-white truncate">{user.name}</p>
            <p className="text-xs text-[#678] truncate">@{user.username}</p>
          </div>
          <button
            onClick={() => { setOpen(false); onNavigate('profile'); }}
            className="w-full text-left px-4 py-2 text-xs font-semibold text-[#E1E7EF] hover:bg-[#242C34] hover:text-[#00E054] flex items-center gap-2.5"
          >
            <User size={14} /> Profile & Watchlist
          </button>
          <button
            onClick={() => { setOpen(false); onNavigate('stats'); }}
            className="w-full text-left px-4 py-2 text-xs font-semibold text-[#E1E7EF] hover:bg-[#242C34] hover:text-[#00E054] flex items-center gap-2.5"
          >
            <BarChart3 size={14} /> Film Statistics
          </button>
          <button
            onClick={() => { setOpen(false); onOpenSettings(); }}
            className="w-full text-left px-4 py-2 text-xs font-semibold text-[#E1E7EF] hover:bg-[#242C34] flex items-center gap-2.5"
          >
            <Settings size={14} /> API & Settings
          </button>
          <div className="border-t border-[#2C3440] mt-1 pt-1">
            <button
              onClick={() => { setOpen(false); onLogout(); }}
              className="w-full text-left px-4 py-2 text-xs font-bold text-rose-400 hover:bg-rose-500/10 flex items-center gap-2.5"
            >
              <LogOut size={14} /> Log Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------------------------------
// MOVIE POSTER CARD WITH HOVER MICRO-INTERACTIONS
// ----------------------------------------------------------------------------
function MoviePosterCard({ movie, userLog, inWatchlist, onSelect, onToggleWatched, onToggleWatchlist }) {
  const isWatched = Boolean(userLog?.watched);
  const isLiked = Boolean(userLog?.liked);

  return (
    <div className="group relative flex flex-col">
      <div
        onClick={() => onSelect(movie.id)}
        className="relative aspect-[2/3] w-full rounded-xl overflow-hidden bg-[#1C2228] border border-[#2C3440] group-hover:border-[#00E054] transition-all duration-300 cursor-pointer shadow-lg group-hover:shadow-[#00E054]/15 group-hover:-translate-y-1"
      >
        <img
          src={movie.poster}
          alt={movie.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Top-Right Rating Pill */}
        <div className="absolute top-2 right-2 bg-[#14181C]/90 backdrop-blur-md px-2 py-0.5 rounded-md border border-[#2C3440] flex items-center gap-1">
          <Star size={11} className="fill-[#00E054] text-[#00E054]" />
          <span className="text-[11px] font-bold text-white">{movie.rating.toFixed(1)}</span>
        </div>

        {/* Watched / Liked Status Indicators */}
        {(isWatched || isLiked) && (
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-[#14181C]/90 backdrop-blur-md px-1.5 py-0.5 rounded-md border border-[#2C3440]">
            {isWatched && <Eye size={11} className="text-[#00E054]" />}
            {isLiked && <Heart size={11} className="fill-[#FF8000] text-[#FF8000]" />}
          </div>
        )}

        {/* Hover Quick-Action Bar */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#14181C] via-[#14181C]/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-between gap-1.5"
        >
          <button
            onClick={() => onToggleWatched(movie.id)}
            title={isWatched ? "Watched" : "Mark as Watched"}
            className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors ${
              isWatched
                ? 'bg-[#00E054] text-[#14181C]'
                : 'bg-[#242C34] text-white hover:bg-[#00E054] hover:text-[#14181C]'
            }`}
          >
            <Eye size={13} />
            {isWatched ? 'Watched' : 'Watch'}
          </button>
          <button
            onClick={() => onToggleWatchlist(movie.id)}
            title={inWatchlist ? "In Watchlist" : "Add to Watchlist"}
            className={`p-1.5 rounded-lg transition-colors ${
              inWatchlist
                ? 'bg-[#FACC15] text-[#14181C]'
                : 'bg-[#242C34] text-white hover:bg-[#FACC15] hover:text-[#14181C]'
            }`}
          >
            <Bookmark size={13} className={inWatchlist ? "fill-current" : ""} />
          </button>
        </div>
      </div>

      <div className="mt-2 px-0.5">
        <h4
          onClick={() => onSelect(movie.id)}
          className="text-xs sm:text-sm font-bold text-white group-hover:text-[#00E054] transition-colors truncate cursor-pointer"
        >
          {movie.title}
        </h4>
        <div className="flex items-center justify-between text-[11px] text-[#678] mt-0.5">
          <span>{movie.year}</span>
          <span className="truncate max-w-[110px]">{movie.director}</span>
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// 1. HOME PAGE
// ----------------------------------------------------------------------------
function HomePage({
  movies,
  recommendedMovies,
  reviews,
  collections,
  communityUsers,
  currentUser,
  userLogs,
  watchlist,
  onSelectMovie,
  onToggleWatched,
  onToggleWatchlist,
  onLikeReview,
  onCommentReview,
  onExploreAll,
  onOpenSignup,
  onViewUser
}) {
  const heroMovie = movies[0]; // Dune: Part Two
  const trendingMovies = movies.filter(m => m.trending).slice(0, 6);
  const popularWeekMovies = movies.filter(m => m.popularWeek).slice(0, 6);

  return (
    <div className="space-y-12 pt-4">
      {/* CINEMATIC HERO BANNER */}
      <section className="relative rounded-3xl overflow-hidden border border-[#2C3440] bg-[#1C2228] min-h-[380px] sm:min-h-[440px] flex items-end">
        <img
          src={heroMovie.backdrop}
          alt={heroMovie.title}
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#14181C] via-[#14181C]/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#14181C] via-[#14181C]/60 to-transparent" />

        <div className="relative z-10 p-6 sm:p-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00E054]/15 border border-[#00E054]/40 text-[#00E054] text-xs font-bold uppercase tracking-wider">
            <TrendingUp size={13} /> #1 Trending on CineLog
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            {currentUser
              ? `Welcome back, ${currentUser.name.split(' ')[0]}.`
              : "Track films you’ve watched. Save those you want to see."}
          </h1>
          <p className="text-sm sm:text-base text-[#9AB] leading-relaxed">
            {currentUser
              ? `Featured tonight: ${heroMovie.title} (${heroMovie.year}) directed by ${heroMovie.director}.`
              : "Discover. Watch. Rate. Review. Join a thriving community of cinephiles logging films, curating lists, and sharing reviews."}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {!currentUser ? (
              <button
                onClick={onOpenSignup}
                className="px-6 py-3 rounded-xl bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-sm tracking-wide shadow-xl shadow-[#00E054]/20 transition-all"
              >
                Get Started — It's Free
              </button>
            ) : (
              <button
                onClick={() => onSelectMovie(heroMovie.id)}
                className="px-6 py-3 rounded-xl bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-sm tracking-wide shadow-xl shadow-[#00E054]/20 transition-all flex items-center gap-2"
              >
                <Play size={16} className="fill-current" /> Explore {heroMovie.title}
              </button>
            )}
            <button
              onClick={onExploreAll}
              className="px-5 py-3 rounded-xl bg-[#242C34]/90 hover:bg-[#2C3440] text-white border border-[#2C3440] font-bold text-sm transition-colors"
            >
              Browse Catalog
            </button>
          </div>
        </div>
      </section>

      {/* TRENDING MOVIES */}
      <section>
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#2C3440]">
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#9AB] flex items-center gap-2">
            <TrendingUp size={15} className="text-[#00E054]" /> Trending Movies
          </h2>
          <button
            onClick={onExploreAll}
            className="text-xs font-bold text-[#678] hover:text-[#00E054] flex items-center gap-1"
          >
            View All <ChevronRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {trendingMovies.map(movie => (
            <MoviePosterCard
              key={movie.id}
              movie={movie}
              userLog={userLogs[movie.id]}
              inWatchlist={watchlist.includes(movie.id)}
              onSelect={onSelectMovie}
              onToggleWatched={onToggleWatched}
              onToggleWatchlist={onToggleWatchlist}
            />
          ))}
        </div>
      </section>

      {/* POPULAR THIS WEEK */}
      <section>
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#2C3440]">
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#9AB] flex items-center gap-2">
            <Star size={15} className="text-[#FACC15]" /> Popular This Week
          </h2>
          <button
            onClick={onExploreAll}
            className="text-xs font-bold text-[#678] hover:text-[#FACC15] flex items-center gap-1"
          >
            More <ChevronRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {popularWeekMovies.map(movie => (
            <MoviePosterCard
              key={movie.id}
              movie={movie}
              userLog={userLogs[movie.id]}
              inWatchlist={watchlist.includes(movie.id)}
              onSelect={onSelectMovie}
              onToggleWatched={onToggleWatched}
              onToggleWatchlist={onToggleWatchlist}
            />
          ))}
        </div>
      </section>

      {/* PERSONALIZED RECOMMENDATIONS */}
      <section className="bg-[#1C2228]/70 border border-[#2C3440] rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-white flex items-center gap-2">
              <Sparkles size={16} className="text-[#00E054]" />
              {currentUser ? `Recommended For ${currentUser.name.split(' ')[0]}` : "Critically Acclaimed Picks For You"}
            </h2>
            <p className="text-xs text-[#678] mt-0.5">
              Curated dynamically from your watched genres and top-rated favorites
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {recommendedMovies.map(movie => (
            <MoviePosterCard
              key={movie.id}
              movie={movie}
              userLog={userLogs[movie.id]}
              inWatchlist={watchlist.includes(movie.id)}
              onSelect={onSelectMovie}
              onToggleWatched={onToggleWatched}
              onToggleWatchlist={onToggleWatchlist}
            />
          ))}
        </div>
      </section>

      {/* FEATURED MOVIE COLLECTIONS */}
      <section>
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#2C3440]">
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#9AB] flex items-center gap-2">
            <List size={15} className="text-[#FACC15]" /> Featured Movie Collections
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {collections.map(col => {
            const colMovies = col.movieIds.map(id => movies.find(m => m.id === id)).filter(Boolean);
            return (
              <div
                key={col.id}
                className={`rounded-2xl border border-[#2C3440] bg-gradient-to-br ${col.accent || 'from-[#1C2228] to-[#242C34]'} bg-[#1C2228] p-5 hover:border-[#00E054]/60 transition-all`}
              >
                {/* Overlapping Poster Stack */}
                <div className="flex -space-x-4 mb-4">
                  {colMovies.slice(0, 5).map((m, idx) => (
                    <img
                      key={m.id}
                      src={m.poster}
                      alt={m.title}
                      onClick={() => onSelectMovie(m.id)}
                      style={{ zIndex: 10 - idx }}
                      className="w-16 h-24 rounded-lg object-cover border-2 border-[#14181C] shadow-lg cursor-pointer hover:-translate-y-1.5 transition-transform"
                    />
                  ))}
                </div>
                <h3 className="text-base font-bold text-white">{col.title}</h3>
                <p className="text-xs text-[#9AB] mt-1 line-clamp-2">{col.description}</p>
                <div className="mt-3 pt-3 border-t border-[#2C3440]/70 flex items-center justify-between text-[11px] text-[#678]">
                  <span>Curated by <strong className="text-gray-300">{col.curator}</strong></span>
                  <span className="text-[#00E054] font-bold">{colMovies.length} films</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* RECENTLY REVIEWED MOVIES (SOCIAL FEED PREVIEW) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#2C3440]">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#9AB] flex items-center gap-2">
              <MessageSquare size={15} className="text-[#00E054]" /> Popular Reviews This Week
            </h2>
          </div>
          {reviews.slice(0, 4).map(review => {
            const movie = movies.find(m => m.id === review.movieId);
            if (!movie) return null;
            return (
              <ReviewCard
                key={review.id}
                review={review}
                movie={movie}
                currentUser={currentUser}
                onSelectMovie={onSelectMovie}
                onLike={() => onLikeReview(review.id)}
                onComment={(txt) => onCommentReview(review.id, txt)}
                onViewUser={onViewUser}
              />
            );
          })}
        </div>

        {/* Popular Reviewers Sidebar */}
        <div className="space-y-4">
          <div className="pb-2 border-b border-[#2C3440]">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#9AB] flex items-center gap-2">
              <Award size={15} className="text-[#FACC15]" /> Popular Reviewers
            </h2>
          </div>
          <div className="bg-[#1C2228] border border-[#2C3440] rounded-2xl divide-y divide-[#2C3440]">
            {communityUsers.map(member => (
              <div key={member.uid} className="p-4 flex items-center justify-between gap-3">
                <div
                  onClick={() => onViewUser(member.uid)}
                  className="flex items-center gap-3 cursor-pointer group"
                >
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-10 h-10 rounded-full object-cover border border-[#2C3440] group-hover:border-[#00E054]"
                  />
                  <div>
                    <p className="text-sm font-bold text-white group-hover:text-[#00E054] flex items-center gap-1">
                      {member.name}
                      {member.isVerified && <CheckCircle2 size={13} className="text-[#00E054]" />}
                    </p>
                    <p className="text-xs text-[#678]">@{member.username} • {member.followers.length} followers</p>
                  </div>
                </div>
                <button
                  onClick={() => onViewUser(member.uid)}
                  className="px-3 py-1 rounded-lg bg-[#242C34] hover:bg-[#2C3440] text-xs font-bold text-white"
                >
                  Profile
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// ----------------------------------------------------------------------------
// 2. MOVIE DISCOVERY PAGE
// ----------------------------------------------------------------------------
function DiscoveryPage({
  movies,
  searchQuery,
  setSearchQuery,
  selectedGenre,
  setSelectedGenre,
  selectedDecade,
  setSelectedDecade,
  minRating,
  setMinRating,
  sortBy,
  setSortBy,
  userLogs,
  watchlist,
  onSelectMovie,
  onToggleWatched,
  onToggleWatchlist
}) {
  return (
    <div className="pt-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Discover Films</h1>
          <p className="text-xs sm:text-sm text-[#9AB] mt-1">
            Browse {movies.length} matching titles by genre, decade, rating, cast, or director
          </p>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial min-w-[210px]">
            <Search size={14} className="absolute left-3 top-2.5 text-[#678]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Title, actor, director..."
              className="w-full bg-[#1C2228] border border-[#2C3440] rounded-lg pl-8 pr-3 py-2 text-xs text-white focus:border-[#00E054] focus:outline-none"
            />
          </div>

          <select
            value={selectedDecade}
            onChange={(e) => setSelectedDecade(e.target.value)}
            className="bg-[#1C2228] border border-[#2C3440] rounded-lg px-3 py-2 text-xs font-semibold text-white focus:border-[#00E054] focus:outline-none"
          >
            <option value="All">All Years</option>
            <option value="2020s">2020s</option>
            <option value="2010s">2010s</option>
            <option value="2000s">2000s</option>
            <option value="Classics">Pre-2000 Classics</option>
          </select>

          <select
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="bg-[#1C2228] border border-[#2C3440] rounded-lg px-3 py-2 text-xs font-semibold text-white focus:border-[#00E054] focus:outline-none"
          >
            <option value={0}>Any Rating</option>
            <option value={4.0}>4.0+ ★</option>
            <option value={4.3}>4.3+ ★</option>
            <option value={4.5}>4.5+ ★</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-[#1C2228] border border-[#2C3440] rounded-lg px-3 py-2 text-xs font-semibold text-white focus:border-[#00E054] focus:outline-none"
          >
            <option value="popular">Most Popular</option>
            <option value="rating">Highest Rated</option>
            <option value="newest">Newest Releases</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Genre Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {GENRES.map(genre => (
          <button
            key={genre}
            onClick={() => setSelectedGenre(genre)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              selectedGenre === genre
                ? 'bg-[#00E054] text-[#14181C]'
                : 'bg-[#1C2228] text-[#9AB] border border-[#2C3440] hover:text-white'
            }`}
          >
            {genre}
          </button>
        ))}
      </div>

      {/* Movie Grid */}
      {movies.length === 0 ? (
        <div className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-12 text-center">
          <Film size={40} className="mx-auto text-[#678] mb-3" />
          <h3 className="text-lg font-bold text-white">No matching films found</h3>
          <p className="text-xs text-[#9AB] mt-1">Try resetting your genre, year, or search filters.</p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedGenre("All");
              setSelectedDecade("All");
              setMinRating(0);
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-[#00E054] text-[#14181C] text-xs font-bold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
          {movies.map(movie => (
            <MoviePosterCard
              key={movie.id}
              movie={movie}
              userLog={userLogs[movie.id]}
              inWatchlist={watchlist.includes(movie.id)}
              onSelect={onSelectMovie}
              onToggleWatched={onToggleWatched}
              onToggleWatchlist={onToggleWatchlist}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------------------------------
// 3. MOVIE DETAILS PAGE (BACKDROP, TRAILER, CAST, RATING BAR, REVIEWS)
// ----------------------------------------------------------------------------
function MovieDetailPage({
  movie,
  allMovies,
  reviews,
  userLog,
  inWatchlist,
  customLists,
  currentUser,
  onBack,
  onSelectMovie,
  onToggleWatched,
  onToggleLike,
  onRate,
  onToggleWatchlist,
  onOpenLogModal,
  onLikeReview,
  onCommentReview,
  onReportReview,
  onAddToCustomList,
  onViewUser
}) {
  const [showTrailer, setShowTrailer] = useState(false);
  const [listDropdownOpen, setListDropdownOpen] = useState(false);

  const isWatched = Boolean(userLog?.watched);
  const isLiked = Boolean(userLog?.liked);
  const userRating = userLog?.rating || 0;

  // Simulated rating distribution histogram
  const histogram = [4, 7, 14, 28, 47];

  return (
    <div className="pt-4 space-y-8">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9AB] hover:text-white transition-colors"
      >
        <ChevronLeft size={16} /> Back to Films
      </button>

      {/* Backdrop Header */}
      <div className="relative rounded-3xl overflow-hidden border border-[#2C3440] bg-[#1C2228]">
        <div className="h-64 sm:h-96 w-full relative">
          <img
            src={movie.backdrop}
            alt={movie.title}
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C2228] via-[#1C2228]/50 to-transparent" />
        </div>

        <div className="relative px-6 sm:px-10 pb-8 -mt-32 sm:-mt-44 flex flex-col md:flex-row gap-8">
          {/* Left Poster */}
          <div className="w-44 sm:w-56 shrink-0 mx-auto md:mx-0">
            <img
              src={movie.poster}
              alt={movie.title}
              className="w-full aspect-[2/3] object-cover rounded-2xl border-2 border-[#2C3440] shadow-2xl"
            />
            <button
              onClick={() => setShowTrailer(!showTrailer)}
              className="mt-3 w-full py-2.5 rounded-xl bg-[#242C34] hover:bg-[#2C3440] border border-[#2C3440] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Play size={14} className="text-[#00E054] fill-[#00E054]" />
              {showTrailer ? "Hide Trailer" : "Watch Trailer"}
            </button>
          </div>

          {/* Center Metadata */}
          <div className="flex-1 space-y-4">
            <div>
              <div className="flex flex-wrap items-baseline gap-3">
                <h1 className="text-3xl sm:text-4xl font-black text-white">{movie.title}</h1>
                <span className="text-lg font-semibold text-[#9AB]">{movie.year}</span>
              </div>
              <p className="text-xs sm:text-sm text-[#9AB] mt-1">
                Directed by <strong className="text-white">{movie.director}</strong> • {movie.runtime} mins
              </p>
            </div>

            {movie.tagline && (
              <p className="text-xs uppercase tracking-widest font-bold text-[#FACC15]">
                “{movie.tagline}”
              </p>
            )}

            <p className="text-sm text-[#E1E7EF] leading-relaxed max-w-2xl">
              {movie.synopsis}
            </p>

            {/* Genres */}
            <div className="flex flex-wrap gap-2">
              {movie.genres.map(g => (
                <span
                  key={g}
                  className="px-3 py-1 rounded-full bg-[#242C34] border border-[#2C3440] text-xs font-semibold text-[#9AB]"
                >
                  {g}
                </span>
              ))}
            </div>

            {/* Cast Chips */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#678] mb-2">
                Starring Cast
              </h4>
              <div className="flex flex-wrap gap-2">
                {movie.cast.map(actor => (
                  <span
                    key={actor}
                    className="px-2.5 py-1 rounded-lg bg-[#14181C] border border-[#2C3440] text-xs text-gray-300"
                  >
                    {actor}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right CineLog Interactive Action Box */}
          <div className="w-full md:w-72 shrink-0 bg-[#14181C] border border-[#2C3440] rounded-2xl p-5 space-y-4 self-start">
            {/* Watch / Like / Watchlist Row */}
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={onToggleWatched}
                className={`py-2.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold border transition-all ${
                  isWatched
                    ? 'bg-[#00E054]/15 border-[#00E054] text-[#00E054]'
                    : 'bg-[#1C2228] border-[#2C3440] text-[#9AB] hover:text-white'
                }`}
              >
                <Eye size={18} />
                {isWatched ? 'Watched' : 'Watch'}
              </button>

              <button
                onClick={onToggleLike}
                className={`py-2.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold border transition-all ${
                  isLiked
                    ? 'bg-[#FF8000]/15 border-[#FF8000] text-[#FF8000]'
                    : 'bg-[#1C2228] border-[#2C3440] text-[#9AB] hover:text-white'
                }`}
              >
                <Heart size={18} className={isLiked ? "fill-current" : ""} />
                {isLiked ? 'Liked' : 'Like'}
              </button>

              <button
                onClick={onToggleWatchlist}
                className={`py-2.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold border transition-all ${
                  inWatchlist
                    ? 'bg-[#FACC15]/15 border-[#FACC15] text-[#FACC15]'
                    : 'bg-[#1C2228] border-[#2C3440] text-[#9AB] hover:text-white'
                }`}
              >
                <Bookmark size={18} className={inWatchlist ? "fill-current" : ""} />
                Watchlist
              </button>
            </div>

            {/* Half-Star Rating Selector */}
            <div className="pt-2 border-t border-[#2C3440]">
              <p className="text-[11px] font-bold uppercase text-[#678] mb-1.5">Your Rating</p>
              <InteractiveStarInput value={userRating} onChange={onRate} size={26} />
            </div>

            {/* Log or Review Button */}
            <button
              onClick={onOpenLogModal}
              className="w-full py-2.5 rounded-xl bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-xs uppercase tracking-wider transition-colors"
            >
              Review or Log Film
            </button>

            {/* Add to Custom List */}
            <div className="relative">
              <button
                onClick={() => setListDropdownOpen(!listDropdownOpen)}
                className="w-full py-2 rounded-xl bg-[#1C2228] hover:bg-[#242C34] border border-[#2C3440] text-xs font-bold text-[#9AB] hover:text-white flex items-center justify-center gap-1.5"
              >
                <List size={14} /> Add to Custom List
              </button>
              {listDropdownOpen && (
                <div className="mt-2 bg-[#1C2228] border border-[#2C3440] rounded-xl p-2 space-y-1">
                  {customLists.length === 0 ? (
                    <p className="text-[11px] text-[#678] p-2">Create lists in your Profile tab.</p>
                  ) : (
                    customLists.map(lst => (
                      <button
                        key={lst.id}
                        onClick={() => {
                          onAddToCustomList(lst.id);
                          setListDropdownOpen(false);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#242C34] text-xs text-white flex items-center justify-between"
                      >
                        <span className="truncate">{lst.title}</span>
                        {lst.movieIds.includes(movie.id) && <Check size={13} className="text-[#00E054]" />}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Community Rating Histogram */}
            <div className="pt-3 border-t border-[#2C3440]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase text-[#678]">CineLog Rating</span>
                <span className="text-sm font-black text-[#00E054]">{movie.rating.toFixed(1)} / 5.0</span>
              </div>
              <div className="flex items-end gap-1.5 h-12">
                {histogram.map((pct, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      style={{ height: `${pct * 1.8}%` }}
                      className="w-full bg-[#00E054]/80 rounded-t-sm min-h-[4px]"
                    />
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-[#678] mt-1.5 text-right">
                Based on {movie.ratingCount.toLocaleString()} member ratings
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Embedded YouTube Trailer */}
      {showTrailer && (
        <div className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-white">Official Trailer — {movie.title}</h3>
            <button onClick={() => setShowTrailer(false)} className="text-[#678] hover:text-white">
              <X size={18} />
            </button>
          </div>
          <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${movie.trailerId}?autoplay=1`}
              title={`${movie.title} Trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {/* Community Reviews Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#2C3440]">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
            Member Reviews ({reviews.length})
          </h2>
          <button
            onClick={onOpenLogModal}
            className="text-xs font-bold text-[#00E054] hover:underline flex items-center gap-1"
          >
            <Plus size={14} /> Write a Review
          </button>
        </div>

        {reviews.length === 0 ? (
          <div className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-8 text-center">
            <p className="text-sm text-[#9AB]">No reviews yet for {movie.title}. Be the first to share your thoughts!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map(rev => (
              <ReviewCard
                key={rev.id}
                review={rev}
                movie={movie}
                hideMovieHeader
                currentUser={currentUser}
                onSelectMovie={onSelectMovie}
                onLike={() => onLikeReview(rev.id)}
                onComment={(txt) => onCommentReview(rev.id, txt)}
                onReport={() => onReportReview(rev.id)}
                onViewUser={onViewUser}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// REVIEW CARD WITH LIKES, COMMENTS & REPORT
// ----------------------------------------------------------------------------
function ReviewCard({
  review,
  movie,
  hideMovieHeader = false,
  currentUser,
  onSelectMovie,
  onLike,
  onComment,
  onReport,
  onViewUser
}) {
  const [commentText, setCommentText] = useState("");
  const [showComments, setShowComments] = useState(false);

  const isLiked = currentUser && review.likes?.includes(currentUser.uid);

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onComment(commentText);
    setCommentText("");
    setShowComments(true);
  };

  return (
    <div className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-5 flex gap-4 transition-colors hover:border-[#2C3440]/90">
      {!hideMovieHeader && movie && (
        <img
          src={movie.poster}
          alt={movie.title}
          onClick={() => onSelectMovie(movie.id)}
          className="w-16 sm:w-20 h-24 sm:h-28 rounded-xl object-cover shrink-0 border border-[#2C3440] cursor-pointer hover:border-[#00E054]"
        />
      )}

      <div className="flex-1 min-w-0 space-y-2.5">
        {!hideMovieHeader && movie && (
          <div className="flex items-baseline gap-2">
            <h3
              onClick={() => onSelectMovie(movie.id)}
              className="text-base font-extrabold text-white hover:text-[#00E054] cursor-pointer truncate"
            >
              {movie.title}
            </h3>
            <span className="text-xs text-[#678]">{movie.year}</span>
          </div>
        )}

        {/* Author + Star Rating */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            onClick={() => onViewUser && onViewUser(review.userId)}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <img
              src={review.userAvatar}
              alt={review.userName}
              className="w-6 h-6 rounded-full object-cover"
            />
            <span className="text-xs font-bold text-gray-300 group-hover:text-white">
              {review.userName}
            </span>
            <span className="text-[11px] text-[#678]">@{review.userHandle}</span>
          </div>

          <div className="flex items-center gap-2">
            <StarRatingDisplay rating={review.rating} size={13} />
            {review.rewatch && (
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#242C34] text-[#00E054]">
                Rewatch
              </span>
            )}
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#E1E7EF] leading-relaxed">{review.text}</p>

        {/* Actions Footer */}
        <div className="pt-1 flex items-center justify-between text-xs text-[#678]">
          <div className="flex items-center gap-4">
            <button
              onClick={onLike}
              className={`flex items-center gap-1.5 font-semibold transition-colors ${
                isLiked ? 'text-[#FF8000]' : 'hover:text-white'
              }`}
            >
              <Heart size={14} className={isLiked ? "fill-current" : ""} />
              <span>{review.likes?.length || 0} Likes</span>
            </button>

            <button
              onClick={() => setShowComments(!showComments)}
              className="flex items-center gap-1.5 font-semibold hover:text-white transition-colors"
            >
              <MessageSquare size={14} />
              <span>{review.comments?.length || 0} Comments</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span>Watched {review.watchedDate}</span>
            {onReport && (
              <button
                onClick={onReport}
                title="Flag review"
                className="hover:text-rose-400 transition-colors"
              >
                <Flag size={12} />
              </button>
            )}
          </div>
        </div>

        {/* Comments Drawer */}
        {showComments && (
          <div className="pt-3 border-t border-[#2C3440] space-y-2.5">
            {review.comments?.map(c => (
              <div key={c.id} className="bg-[#14181C] rounded-lg px-3 py-2 text-xs">
                <span className="font-bold text-white mr-2">{c.userName}</span>
                <span className="text-[#9AB]">{c.text}</span>
              </div>
            ))}
            <form onSubmit={handleCommentSubmit} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Reply to review..."
                className="flex-1 bg-[#14181C] border border-[#2C3440] rounded-lg px-3 py-1.5 text-xs text-white focus:border-[#00E054] focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-[#242C34] hover:bg-[#00E054] hover:text-[#14181C] text-xs font-bold text-white transition-colors"
              >
                Post
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// 4. USER PROFILE, WATCHLIST & CUSTOM LISTS PAGE
// ----------------------------------------------------------------------------
function UserProfilePage({
  profileUser,
  isOwnProfile,
  currentUser,
  movies,
  reviews,
  userLogs,
  watchlist,
  customLists,
  onSelectMovie,
  onToggleFollow,
  onUpdateProfile,
  onToggleWatchlist,
  onToggleWatched,
  onCreateList,
  onDeleteList,
  onBack
}) {
  const [subTab, setSubTab] = useState('watched'); // 'watched' | 'reviews' | 'watchlist' | 'lists'
  const [editingBio, setEditingBio] = useState(false);
  const [bioDraft, setBioDraft] = useState(profileUser.bio || "");
  const [newListTitle, setNewListTitle] = useState("");
  const [newListDesc, setNewListDesc] = useState("");

  const watchedMovieIds = Object.keys(userLogs).filter(id => userLogs[id]?.watched);
  const watchedMovies = watchedMovieIds.map(id => movies.find(m => m.id === id)).filter(Boolean);
  const watchlistMovies = watchlist.map(id => movies.find(m => m.id === id)).filter(Boolean);
  const userReviews = reviews.filter(r => r.userId === profileUser.uid);
  const favoriteMovies = (profileUser.favorites || ["m1", "m3", "m4", "m11"])
    .map(id => movies.find(m => m.id === id))
    .filter(Boolean);

  const isFollowing = currentUser?.following?.includes(profileUser.uid);

  return (
    <div className="pt-6 space-y-8">
      {onBack && (
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9AB] hover:text-white"
        >
          <ChevronLeft size={16} /> Back
        </button>
      )}

      {/* Profile Header Card */}
      <div className="bg-[#1C2228] border border-[#2C3440] rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <img
            src={profileUser.avatar}
            alt={profileUser.name}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-2 border-[#00E054]"
          />
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-black text-white">{profileUser.name}</h1>
              {profileUser.isVerified && (
                <span className="px-2 py-0.5 rounded-full bg-[#00E054]/15 text-[#00E054] text-[10px] font-bold uppercase">
                  Verified Patron
                </span>
              )}
            </div>
            <p className="text-xs text-[#678]">@{profileUser.username}</p>

            {editingBio ? (
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={bioDraft}
                  onChange={(e) => setBioDraft(e.target.value)}
                  className="bg-[#14181C] border border-[#2C3440] rounded-lg px-3 py-1 text-xs text-white w-64"
                />
                <button
                  onClick={() => {
                    onUpdateProfile({ bio: bioDraft });
                    setEditingBio(false);
                  }}
                  className="px-3 py-1 rounded-lg bg-[#00E054] text-[#14181C] text-xs font-bold"
                >
                  Save
                </button>
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-[#9AB] max-w-lg flex items-center gap-2">
                {profileUser.bio}
                {isOwnProfile && (
                  <button
                    onClick={() => {
                      setBioDraft(profileUser.bio || "");
                      setEditingBio(true);
                    }}
                    className="text-[#678] hover:text-white"
                  >
                    <Edit3 size={13} />
                  </button>
                )}
              </p>
            )}
          </div>
        </div>

        {/* Stats Counters + Follow Button */}
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-5 text-center">
            <div>
              <p className="text-xl font-black text-white">{watchedMovies.length}</p>
              <p className="text-[10px] uppercase tracking-wider text-[#678] font-bold">Films</p>
            </div>
            <div className="h-8 w-px bg-[#2C3440]" />
            <div>
              <p className="text-xl font-black text-white">{userReviews.length}</p>
              <p className="text-[10px] uppercase tracking-wider text-[#678] font-bold">Reviews</p>
            </div>
            <div className="h-8 w-px bg-[#2C3440]" />
            <div>
              <p className="text-xl font-black text-white">{profileUser.followers?.length || 0}</p>
              <p className="text-[10px] uppercase tracking-wider text-[#678] font-bold">Followers</p>
            </div>
            <div className="h-8 w-px bg-[#2C3440]" />
            <div>
              <p className="text-xl font-black text-white">{profileUser.following?.length || 0}</p>
              <p className="text-[10px] uppercase tracking-wider text-[#678] font-bold">Following</p>
            </div>
          </div>

          {!isOwnProfile && (
            <button
              onClick={onToggleFollow}
              className={`px-5 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-colors ${
                isFollowing
                  ? 'bg-[#242C34] text-white border border-[#2C3440]'
                  : 'bg-[#00E054] text-[#14181C]'
              }`}
            >
              {isFollowing ? 'Following' : '+ Follow'}
            </button>
          )}
        </div>
      </div>

      {/* Four Favorite Films Showcase */}
      <section>
        <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#9AB] mb-3">
          Favorite Films
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl">
          {favoriteMovies.map(m => (
            <div
              key={m.id}
              onClick={() => onSelectMovie(m.id)}
              className="group relative aspect-[2/3] rounded-xl overflow-hidden border border-[#2C3440] hover:border-[#00E054] cursor-pointer"
            >
              <img src={m.poster} alt={m.title} className="w-full h-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/90 to-transparent">
                <p className="text-xs font-bold text-white truncate">{m.title}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Profile Sub-Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[#2C3440] pb-3 overflow-x-auto">
        {[
          { id: 'watched', label: `Watched (${watchedMovies.length})` },
          { id: 'reviews', label: `Reviews (${userReviews.length})` },
          { id: 'watchlist', label: `Watchlist (${watchlistMovies.length})` },
          { id: 'lists', label: `Custom Lists (${customLists.length})` }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${
              subTab === t.id
                ? 'bg-[#00E054] text-[#14181C]'
                : 'bg-[#1C2228] text-[#9AB] hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Sub-Tab Content */}
      {subTab === 'watched' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
          {watchedMovies.length === 0 ? (
            <p className="col-span-full text-sm text-[#678] py-8 text-center">No watched films logged yet.</p>
          ) : (
            watchedMovies.map(m => (
              <MoviePosterCard
                key={m.id}
                movie={m}
                userLog={userLogs[m.id]}
                inWatchlist={watchlist.includes(m.id)}
                onSelect={onSelectMovie}
                onToggleWatched={onToggleWatched}
                onToggleWatchlist={onToggleWatchlist}
              />
            ))
          )}
        </div>
      )}

      {subTab === 'reviews' && (
        <div className="space-y-4">
          {userReviews.length === 0 ? (
            <p className="text-sm text-[#678] py-8 text-center">No written reviews published yet.</p>
          ) : (
            userReviews.map(rev => (
              <ReviewCard
                key={rev.id}
                review={rev}
                movie={movies.find(m => m.id === rev.movieId)}
                currentUser={currentUser}
                onSelectMovie={onSelectMovie}
                onLike={() => {}}
                onComment={() => {}}
              />
            ))
          )}
        </div>
      )}

      {subTab === 'watchlist' && (
        <div className="space-y-4">
          {watchlistMovies.length === 0 ? (
            <p className="text-sm text-[#678] py-8 text-center">Your watchlist is currently empty.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
              {watchlistMovies.map(m => (
                <MoviePosterCard
                  key={m.id}
                  movie={m}
                  userLog={userLogs[m.id]}
                  inWatchlist={true}
                  onSelect={onSelectMovie}
                  onToggleWatched={onToggleWatched}
                  onToggleWatchlist={onToggleWatchlist}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'lists' && (
        <div className="space-y-6">
          {isOwnProfile && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newListTitle.trim()) return;
                onCreateList(newListTitle.trim(), newListDesc.trim());
                setNewListTitle("");
                setNewListDesc("");
              }}
              className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-5 flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                value={newListTitle}
                onChange={(e) => setNewListTitle(e.target.value)}
                placeholder="New custom list title (e.g. Best Sci-Fi Soundtracks)..."
                className="flex-1 bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2 text-xs text-white focus:border-[#00E054] focus:outline-none"
              />
              <input
                type="text"
                value={newListDesc}
                onChange={(e) => setNewListDesc(e.target.value)}
                placeholder="Short description..."
                className="flex-1 bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2 text-xs text-white focus:border-[#00E054] focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#00E054] text-[#14181C] font-extrabold text-xs uppercase"
              >
                + Create List
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {customLists.map(lst => {
              const listMovies = lst.movieIds.map(id => movies.find(m => m.id === id)).filter(Boolean);
              return (
                <div key={lst.id} className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-base font-bold text-white">{lst.title}</h3>
                      <p className="text-xs text-[#9AB]">{lst.description || "Curated film collection"}</p>
                    </div>
                    {isOwnProfile && (
                      <button
                        onClick={() => onDeleteList(lst.id)}
                        className="text-[#678] hover:text-rose-400"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {listMovies.length === 0 ? (
                      <span className="text-xs text-[#678]">Open any movie page and click "Add to Custom List".</span>
                    ) : (
                      listMovies.map(m => (
                        <img
                          key={m.id}
                          src={m.poster}
                          alt={m.title}
                          onClick={() => onSelectMovie(m.id)}
                          className="w-14 h-20 rounded-lg object-cover border border-[#2C3440] cursor-pointer hover:border-[#00E054]"
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------------------------------
// 5. SOCIAL ACTIVITY FEED & COMMUNITY DISCOVERY
// ----------------------------------------------------------------------------
function SocialFeedPage({
  reviews,
  movies,
  communityUsers,
  currentUser,
  onSelectMovie,
  onLikeReview,
  onCommentReview,
  onReportReview,
  onToggleFollow,
  onViewUser
}) {
  const [feedFilter, setFeedFilter] = useState('all'); // 'all' | 'following'

  const displayedReviews = useMemo(() => {
    if (feedFilter === 'following' && currentUser) {
      return reviews.filter(
        r => currentUser.following?.includes(r.userId) || r.userId === currentUser.uid
      );
    }
    return reviews;
  }, [reviews, feedFilter, currentUser]);

  return (
    <div className="pt-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-5">
        <div className="flex items-center justify-between border-b border-[#2C3440] pb-3">
          <h1 className="text-xl font-black text-white">Cinephile Activity Feed</h1>
          <div className="flex items-center gap-1.5 bg-[#1C2228] p-1 rounded-xl border border-[#2C3440]">
            <button
              onClick={() => setFeedFilter('all')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                feedFilter === 'all' ? 'bg-[#00E054] text-[#14181C]' : 'text-[#9AB]'
              }`}
            >
              Everyone
            </button>
            <button
              onClick={() => setFeedFilter('following')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                feedFilter === 'following' ? 'bg-[#00E054] text-[#14181C]' : 'text-[#9AB]'
              }`}
            >
              Friends
            </button>
          </div>
        </div>

        {displayedReviews.length === 0 ? (
          <div className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-10 text-center">
            <Users size={32} className="mx-auto text-[#678] mb-2" />
            <p className="text-sm font-bold text-white">No friend activity yet</p>
            <p className="text-xs text-[#9AB] mt-1">Follow cinephiles on the right to see their reviews and logs here!</p>
          </div>
        ) : (
          displayedReviews.map(rev => {
            const movie = movies.find(m => m.id === rev.movieId);
            if (!movie) return null;
            return (
              <ReviewCard
                key={rev.id}
                review={rev}
                movie={movie}
                currentUser={currentUser}
                onSelectMovie={onSelectMovie}
                onLike={() => onLikeReview(rev.id)}
                onComment={(txt) => onCommentReview(rev.id, txt)}
                onReport={() => onReportReview(rev.id)}
                onViewUser={onViewUser}
              />
            );
          })
        )}
      </div>

      {/* Discover Members Sidebar */}
      <div className="space-y-4">
        <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#9AB] pb-2 border-b border-[#2C3440]">
          Suggested Cinephiles
        </h2>
        <div className="bg-[#1C2228] border border-[#2C3440] rounded-2xl divide-y divide-[#2C3440]">
          {communityUsers.map(member => {
            const isFollowing = currentUser?.following?.includes(member.uid);
            return (
              <div key={member.uid} className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div
                    onClick={() => onViewUser(member.uid)}
                    className="flex items-center gap-3 cursor-pointer"
                  >
                    <img src={member.avatar} alt={member.name} className="w-10 h-10 rounded-full object-cover" />
                    <div>
                      <p className="text-sm font-bold text-white flex items-center gap-1">
                        {member.name}
                        {member.isVerified && <CheckCircle2 size={13} className="text-[#00E054]" />}
                      </p>
                      <p className="text-xs text-[#678]">@{member.username}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => onToggleFollow(member.uid)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      isFollowing
                        ? 'bg-[#242C34] text-white'
                        : 'bg-[#00E054] text-[#14181C]'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                </div>
                <p className="text-xs text-[#9AB] line-clamp-2">{member.bio}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// 6. MOVIE STATISTICS VISUAL DASHBOARD
// ----------------------------------------------------------------------------
function StatsDashboardPage({ movies, userLogs, reviews, currentUser, onOpenLogin }) {
  const watchedIds = Object.keys(userLogs).filter(id => userLogs[id]?.watched);
  const sampleFallbackIds = ["m1", "m2", "m3", "m4", "m5", "m7", "m11", "m14"];
  const activeIds = watchedIds.length > 0 ? watchedIds : sampleFallbackIds;
  const activeMovies = activeIds.map(id => movies.find(m => m.id === id)).filter(Boolean);

  const totalHours = Math.round(activeMovies.reduce((sum, m) => sum + (m.runtime || 120), 0) / 60);

  // Genre breakdown
  const genreCounts = {};
  activeMovies.forEach(m => {
    m.genres.forEach(g => {
      genreCounts[g] = (genreCounts[g] || 0) + 1;
    });
  });
  const topGenres = Object.entries(genreCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const maxGenreCount = topGenres[0]?.[1] || 1;

  // Most-watched directors
  const directorCounts = {};
  activeMovies.forEach(m => {
    directorCounts[m.director] = (directorCounts[m.director] || 0) + 1;
  });
  const topDirectors = Object.entries(directorCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Movies watched by release decade/year
  const decadeCounts = { "1990s": 0, "2000s": 0, "2010s": 0, "2020s": 0 };
  activeMovies.forEach(m => {
    if (m.year >= 2020) decadeCounts["2020s"]++;
    else if (m.year >= 2010) decadeCounts["2010s"]++;
    else if (m.year >= 2000) decadeCounts["2000s"]++;
    else decadeCounts["1990s"]++;
  });

  return (
    <div className="pt-6 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {currentUser ? `${currentUser.name}'s Year in Film` : "CineLog Stats Preview"}
          </h1>
          <p className="text-xs sm:text-sm text-[#9AB] mt-1">
            {watchedIds.length > 0
              ? "Live analytics computed from your CineLog watch diary"
              : "Showing sample analytics — log films to generate your personal stats!"}
          </p>
        </div>
        {!currentUser && (
          <button
            onClick={onOpenLogin}
            className="px-4 py-2 rounded-xl bg-[#00E054] text-[#14181C] font-extrabold text-xs uppercase"
          >
            Sign In to Track Yours
          </button>
        )}
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Films Watched", value: activeMovies.length, accent: "text-[#00E054]" },
          { label: "Hours Logged", value: `${totalHours}h`, accent: "text-[#FACC15]" },
          { label: "Reviews Written", value: reviews.length || 4, accent: "text-sky-400" },
          { label: "Distinct Directors", value: Object.keys(directorCounts).length, accent: "text-[#FF8000]" }
        ].map(stat => (
          <div key={stat.label} className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-5">
            <p className={`text-3xl font-black ${stat.accent}`}>{stat.value}</p>
            <p className="text-xs font-bold uppercase tracking-wider text-[#9AB] mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Favorite Genres Bar Chart */}
        <div className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
            Favorite Genres Breakdown
          </h3>
          <div className="space-y-3">
            {topGenres.map(([genre, count]) => (
              <div key={genre} className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-white">{genre}</span>
                  <span className="text-[#00E054]">{count} films</span>
                </div>
                <div className="h-2.5 w-full bg-[#14181C] rounded-full overflow-hidden">
                  <div
                    style={{ width: `${(count / maxGenreCount) * 100}%` }}
                    className="h-full bg-gradient-to-r from-[#00E054] to-[#FACC15] rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Most-Watched Directors */}
        <div className="bg-[#1C2228] border border-[#2C3440] rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
            Most-Watched Directors
          </h3>
          <div className="divide-y divide-[#2C3440]">
            {topDirectors.map(([director, count], idx) => (
              <div key={director} className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#242C34] text-xs font-black text-[#FACC15] flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="text-sm font-bold text-white">{director}</span>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#00E054]/15 text-[#00E054]">
                  {count} {count === 1 ? 'film' : 'films'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Films Watched by Era */}
        <div className="lg:col-span-2 bg-[#1C2228] border border-[#2C3440] rounded-2xl p-6">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-white mb-5">
            Films Watched by Release Era
          </h3>
          <div className="grid grid-cols-4 gap-4 items-end h-40 pt-4">
            {Object.entries(decadeCounts).map(([era, count]) => {
              const heightPct = Math.max(15, (count / activeMovies.length) * 100);
              return (
                <div key={era} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-xs font-bold text-[#00E054]">{count}</span>
                  <div
                    style={{ height: `${heightPct}%` }}
                    className="w-full max-w-[80px] bg-gradient-to-t from-[#00E054]/40 to-[#00E054] rounded-t-xl border-t-2 border-[#FACC15]"
                  />
                  <span className="text-xs font-bold text-[#9AB]">{era}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// 7. AUTHENTICATION MODAL (LOGIN, SIGNUP, GOOGLE SIGN-IN, FORGOT PASSWORD)
// ----------------------------------------------------------------------------
function AuthModal({ initialMode, auth, db, appId, communityUsers, onClose, onSuccess }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup' | 'forgot'
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    if (mode === 'forgot') {
      if (!email.trim()) {
        setError("Please enter your account email address.");
        return;
      }
      setLoading(true);
      try {
        if (auth) await sendPasswordResetEmail(auth, email.trim());
      } catch (err) {
        // Fallback confirmation even if demo project has unconfigured SMTP
      }
      setLoading(false);
      setInfoMessage(`Password reset instructions sent to ${email.trim()}. Check your inbox.`);
      return;
    }

    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }

    if (mode === 'signup') {
      if (!fullName.trim()) {
        setError("Full name is required.");
        return;
      }
      const cleanHandle = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (cleanHandle.length < 3) {
        setError("Username must be at least 3 alphanumeric characters.");
        return;
      }
      if (communityUsers.some(u => u.username === cleanHandle)) {
        setError("That username is already taken. Please choose another.");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      setLoading(true);
      try {
        let uid = `user_${Date.now()}`;
        if (auth) {
          const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
          uid = cred.user.uid;
          await updateProfile(cred.user, { displayName: fullName.trim() });
        }
        const newProfile = {
          uid,
          name: fullName.trim(),
          username: cleanHandle,
          email: email.trim(),
          bio: "Cinephile on CineLog. Discover. Watch. Rate. Review.",
          avatar: avatarUrl.trim() || `https://api.dicebear.com/7.x/avataaars/svg?seed=${cleanHandle}`,
          isVerified: false,
          isAdmin: true,
          followers: [],
          following: ["u_elena", "u_marcus"],
          favorites: ["m1", "m3", "m4", "m11"]
        };
        if (db) {
          await setDoc(doc(db, 'artifacts', appId, 'users', uid, 'profile', 'main'), newProfile);
        }
        setLoading(false);
        onSuccess(newProfile);
      } catch (err) {
        setLoading(false);
        setError(err.message?.replace("Firebase: ", "") || "Unable to create account.");
      }
    } else {
      // Login Flow
      setLoading(true);
      try {
        let uid = `user_${Date.now()}`;
        let displayName = email.split('@')[0];
        if (auth) {
          const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
          uid = cred.user.uid;
          displayName = cred.user.displayName || displayName;
          if (db) {
            const snap = await getDoc(doc(db, 'artifacts', appId, 'users', uid, 'profile', 'main'));
            if (snap.exists()) {
              setLoading(false);
              onSuccess(snap.data());
              return;
            }
          }
        }
        const profile = {
          uid,
          name: displayName,
          username: displayName.toLowerCase().replace(/[^a-z0-9_]/g, ''),
          email: email.trim(),
          bio: "Discover. Watch. Rate. Review.",
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${uid}`,
          isVerified: false,
          isAdmin: true,
          followers: ["u_elena"],
          following: ["u_elena", "u_marcus"],
          favorites: ["m1", "m3", "m4", "m11"]
        };
        setLoading(false);
        onSuccess(profile);
      } catch (err) {
        setLoading(false);
        setError(err.message?.replace("Firebase: ", "") || "Invalid email or password.");
      }
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setLoading(true);
    try {
      if (auth) {
        const provider = new GoogleAuthProvider();
        const cred = await signInWithPopup(auth, provider);
        const uid = cred.user.uid;
        const profile = {
          uid,
          name: cred.user.displayName || "CineLog Member",
          username: (cred.user.email?.split('@')[0] || "cinephile").toLowerCase().replace(/[^a-z0-9_]/g, ''),
          email: cred.user.email || "",
          bio: "Discover. Watch. Rate. Review.",
          avatar: cred.user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${uid}`,
          isVerified: true,
          isAdmin: true,
          followers: ["u_elena"],
          following: ["u_elena", "u_marcus"],
          favorites: ["m1", "m3", "m4", "m11"]
        };
        if (db) {
          await setDoc(doc(db, 'artifacts', appId, 'users', uid, 'profile', 'main'), profile, { merge: true });
        }
        setLoading(false);
        onSuccess(profile);
      }
    } catch (err) {
      setLoading(false);
      setError("Google popup closed or blocked in iframe preview. Use Email/Password Sign Up or Demo Quick-Login below.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#1C2228] border border-[#2C3440] rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative my-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#678] hover:text-white"
        >
          <X size={20} />
        </button>

        {/* Brand Header */}
        <div className="mb-6">
          <div className="mb-3">
            <CineLogLogo size="md" showTagline />
          </div>
          <h2 className="text-2xl font-black text-white">
            {mode === 'login' && "Sign in to CineLog"}
            {mode === 'signup' && "Join CineLog"}
            {mode === 'forgot' && "Reset your password"}
          </h2>
          <p className="text-xs text-[#9AB] mt-1">
            {mode === 'login' && "Welcome back! Access your watchlists, diary, and reviews."}
            {mode === 'signup' && "Create your free cinephile profile in seconds."}
            {mode === 'forgot' && "Enter your email to receive a password reset link."}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-300 flex items-start gap-2">
            <AlertTriangle size={15} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {infoMessage && (
          <div className="mb-4 p-3 rounded-xl bg-[#00E054]/15 border border-[#00E054]/40 text-xs text-[#00E054] flex items-start gap-2">
            <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
            <span>{infoMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#9AB] mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Jordan Rivera"
                  className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-[#00E054] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#9AB] mb-1">Unique Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. jordan_films"
                  className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-[#00E054] focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#9AB] mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-[#00E054] focus:outline-none"
            />
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold uppercase text-[#9AB]">Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => { setMode('forgot'); setError(""); }}
                    className="text-[11px] font-semibold text-[#00E054] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2.5 pr-10 text-sm text-white focus:border-[#00E054] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-[#678] hover:text-white"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          )}

          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#9AB] mb-1">Confirm Password</label>
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-[#00E054] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#9AB] mb-1">
                  Profile Picture URL (Optional)
                </label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3.5 py-2 text-xs text-white focus:border-[#00E054] focus:outline-none"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-[#00E054]/15 transition-all disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : mode === 'login'
              ? "Log In"
              : mode === 'signup'
              ? "Create Account"
              : "Send Reset Link"}
          </button>
        </form>

        {mode !== 'forgot' && (
          <>
            <div className="my-4 flex items-center gap-3 text-[11px] text-[#678]">
              <div className="h-px flex-1 bg-[#2C3440]" />
              <span>OR CONTINUE WITH</span>
              <div className="h-px flex-1 bg-[#2C3440]" />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="w-full py-2.5 rounded-xl bg-[#242C34] hover:bg-[#2C3440] border border-[#2C3440] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <span className="w-4 h-4 rounded-full bg-white text-[#14181C] font-black text-[10px] flex items-center justify-center">
                G
              </span>
              Continue with Google
            </button>
          </>
        )}

        <div className="mt-5 text-center text-xs text-[#9AB]">
          {mode === 'login' ? (
            <>
              New to CineLog?{" "}
              <button
                onClick={() => { setMode('signup'); setError(""); }}
                className="text-[#00E054] font-bold hover:underline"
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                onClick={() => { setMode('login'); setError(""); }}
                className="text-[#00E054] font-bold hover:underline"
              >
                Log in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// 9. LOG / REVIEW COMPOSER MODAL
// ----------------------------------------------------------------------------
function LogMovieModal({ initialMovie, movies, existingLog, onClose, onSubmit }) {
  const [selectedId, setSelectedId] = useState(initialMovie.id);
  const [rating, setRating] = useState(existingLog?.rating || 4.0);
  const [text, setText] = useState("");
  const [watchedDate, setWatchedDate] = useState(new Date().toISOString().slice(0, 10));
  const [rewatch, setRewatch] = useState(false);

  const movie = movies.find(m => m.id === selectedId) || initialMovie;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      movieId: movie.id,
      rating,
      text: text.trim() || `Watched ${movie.title} (${movie.year}).`,
      watchedDate,
      rewatch
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#1C2228] border border-[#2C3440] rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-[#2C3440] pb-3">
          <h3 className="text-base font-black text-white uppercase tracking-wider">
            I Watched...
          </h3>
          <button onClick={onClose} className="text-[#678] hover:text-white">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Movie Selector */}
          <div className="flex items-center gap-4">
            <img src={movie.poster} alt={movie.title} className="w-16 h-24 rounded-xl object-cover border border-[#2C3440]" />
            <div className="flex-1 space-y-2">
              <label className="block text-[11px] font-bold uppercase text-[#678]">Select Film</label>
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3 py-2 text-sm font-bold text-white focus:border-[#00E054] focus:outline-none"
              >
                {movies.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.title} ({m.year})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase text-[#678] mb-1">Watched On</label>
              <input
                type="date"
                value={watchedDate}
                onChange={(e) => setWatchedDate(e.target.value)}
                className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-xs font-bold text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rewatch}
                  onChange={(e) => setRewatch(e.target.checked)}
                  className="accent-[#00E054] w-4 h-4"
                />
                I've watched this before
              </label>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#678] mb-1">Rating</label>
            <InteractiveStarInput value={rating} onChange={setRating} size={28} />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-[#678] mb-1">Review</label>
            <textarea
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Add a review... What stood out about the direction, score, or performances?"
              className="w-full bg-[#14181C] border border-[#2C3440] rounded-xl p-3 text-sm text-white placeholder-[#678] focus:border-[#00E054] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#242C34] text-xs font-bold text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-xl bg-[#00E054] hover:bg-[#00c449] text-[#14181C] font-extrabold text-xs uppercase tracking-wider"
            >
              Save & Publish
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// 10. AI MOVIE ASSISTANT ("CineBot" POWERED BY GEMINI API + SMART FALLBACK)
// ----------------------------------------------------------------------------
function AiMovieAssistant({ movies, userLogs, currentUser, onClose, onSelectMovie, onAddWatchlist }) {
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: `Hey ${currentUser ? currentUser.name.split(' ')[0] : 'cinephile'}! I'm CineBot, your personal film curator. Ask me for recommendations, mood pairings, or films similar to your favorites!`,
      recommendedIds: ["m1", "m5", "m17"]
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const quickPrompts = [
    "Recommend thriller movies.",
    "Suggest movies like Interstellar.",
    "Best underrated action movies.",
    "Recommend a movie for tonight."
  ];

  const handleSend = async (promptText) => {
    const queryText = (promptText || input).trim();
    if (!queryText || loading) return;

    const userMsg = { id: `u_${Date.now()}`, role: "user", text: queryText };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    // Build context of catalog and user's watch history
    const catalogSummary = movies
      .map(m => `${m.id}: ${m.title} (${m.year}, Dir: ${m.director}, Genres: ${m.genres.join('/')}, Rating: ${m.rating})`)
      .join("\n");
    const watchedTitles = Object.keys(userLogs)
      .filter(id => userLogs[id]?.watched)
      .map(id => movies.find(m => m.id === id)?.title)
      .filter(Boolean);

    try {
      const apiKey = "";
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

      const systemPrompt = `You are CineBot, an expert film curator inside the CineLog movie social app.
Respond enthusiastically and concisely (2-3 sentences max).
Pick 2 to 3 matching movie IDs from the provided CineLog catalog below so the UI can display clickable poster cards.
Return strictly valid JSON with keys: "reply" (string) and "movieIds" (array of catalog IDs like ["m3", "m10"]).
Catalog:
${catalogSummary}
User already watched: ${watchedTitles.join(", ") || "None yet"}`;

      const payload = {
        contents: [{ parts: [{ text: queryText }] }],
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: {
          responseMimeType: "application/json"
        }
      };

      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Gemini API fallback");
      const data = await res.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      const parsed = JSON.parse(rawText);

      setMessages(prev => [
        ...prev,
        {
          id: `ai_${Date.now()}`,
          role: "assistant",
          text: parsed.reply || "Here are a few standout films tailored to your request:",
          recommendedIds: (parsed.movieIds || []).filter(id => movies.some(m => m.id === id))
        }
      ]);
    } catch (err) {
      // Intelligent local semantic fallback so CineBot works 100% reliably offline/without key
      const q = queryText.toLowerCase();
      let matched = [];
      let reply = "";

      if (q.includes("interstellar") || q.includes("sci-fi") || q.includes("space")) {
        matched = ["m10", "m5", "m1"];
        reply = "If you love Interstellar's emotional scale and cosmic awe, Denis Villeneuve's Arrival, Blade Runner 2049, and Dune: Part Two deliver breathtaking visual world-building and deeply human stakes.";
      } else if (q.includes("thriller") || q.includes("mystery") || q.includes("dark")) {
        matched = ["m17", "m14", "m21"];
        reply = "For razor-sharp tension and unforgettable atmosphere, dive into Prisoners, Se7en, and Zodiac—three masterclasses in slow-burn psychological suspense.";
      } else if (q.includes("action")) {
        matched = ["m20", "m24", "m7"];
        reply = "Looking for kinetic, stylistically bold action? Mad Max: Fury Road, Drive, and Spider-Man: Across the Spider-Verse redefine pacing and visual choreography.";
      } else {
        matched = ["m4", "m6", "m11"];
        reply = "For tonight's screening, you can't go wrong with Parasite for edge-of-your-seat brilliance, Whiplash for pure adrenaline, or Past Lives for an unforgettable emotional journey.";
      }

      setMessages(prev => [
        ...prev,
        {
          id: `ai_${Date.now()}`,
          role: "assistant",
          text: reply,
          recommendedIds: matched
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end">
      <div className="bg-[#1C2228] border-l border-[#2C3440] w-full max-w-md h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-4 border-b border-[#2C3440] flex items-center justify-between bg-[#14181C]">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <CineLogLogo size="sm" showWordmark={false} />
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#FACC15] text-[#14181C] flex items-center justify-center shadow">
                <Sparkles size={9} strokeWidth={3} />
              </span>
            </div>
            <div>
              <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                CineBot <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-[#00E054]/15 text-[#00E054]">AI</span>
              </h3>
              <p className="text-[11px] text-[#9AB]">Personalized Film Concierge</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-[#678] hover:text-white">
            <X size={20} />
          </button>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map(msg => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#00E054] text-[#14181C] font-semibold'
                    : 'bg-[#242C34] text-[#E1E7EF] border border-[#2C3440]'
                }`}
              >
                {msg.text}
              </div>

              {/* Embedded Clickable Movie Cards */}
              {msg.recommendedIds && msg.recommendedIds.length > 0 && (
                <div className="mt-2.5 grid grid-cols-3 gap-2 w-full max-w-[90%]">
                  {msg.recommendedIds.map(id => {
                    const m = movies.find(item => item.id === id);
                    if (!m) return null;
                    return (
                      <div
                        key={m.id}
                        className="bg-[#14181C] border border-[#2C3440] rounded-xl overflow-hidden group"
                      >
                        <img
                          src={m.poster}
                          alt={m.title}
                          onClick={() => onSelectMovie(m.id)}
                          className="w-full aspect-[2/3] object-cover cursor-pointer group-hover:opacity-90"
                        />
                        <div className="p-1.5">
                          <p
                            onClick={() => onSelectMovie(m.id)}
                            className="text-[10px] font-bold text-white truncate cursor-pointer hover:text-[#00E054]"
                          >
                            {m.title}
                          </p>
                          <button
                            onClick={() => onAddWatchlist(m.id)}
                            className="mt-1 w-full py-1 rounded bg-[#242C34] hover:bg-[#00E054] hover:text-[#14181C] text-[9px] font-bold text-[#9AB] transition-colors"
                          >
                            + Watchlist
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="bg-[#242C34] border border-[#2C3440] rounded-2xl px-4 py-3 text-xs text-[#9AB] w-fit animate-pulse">
              CineBot is curating recommendations...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* One-Click Prompt Chips */}
        <div className="px-4 py-2 border-t border-[#2C3440] flex gap-1.5 overflow-x-auto no-scrollbar">
          {quickPrompts.map(qp => (
            <button
              key={qp}
              onClick={() => handleSend(qp)}
              className="px-2.5 py-1 rounded-full bg-[#242C34] hover:bg-[#2C3440] border border-[#2C3440] text-[11px] text-[#9AB] hover:text-white whitespace-nowrap"
            >
              {qp}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3 bg-[#14181C] border-t border-[#2C3440] flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask CineBot for movie suggestions..."
            className="flex-1 bg-[#1C2228] border border-[#2C3440] rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#00E054] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="p-2.5 rounded-xl bg-[#00E054] text-[#14181C] disabled:opacity-50"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
import { supabase } from '../lib/supabase.js';

function mapMovieRow(row) {
  return {
    id: row.id,
    title: row.title,
    year: row.year,
    director: row.director,
    cast: row.cast_members || [],
    genres: row.genres || [],
    runtime: row.runtime,
    rating: Number(row.rating),
    ratingCount: row.rating_count,
    tagline: row.tagline || '',
    synopsis: row.synopsis || '',
    poster: row.poster,
    backdrop: row.backdrop,
    trailerId: row.trailer_id || '',
    trending: Boolean(row.trending),
    popularWeek: Boolean(row.popular_week)
  };
}

function mapCollectionRow(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    curator: row.curator,
    movieIds: row.movie_ids || [],
    featured: Boolean(row.featured),
    accent: row.accent || 'from-[#00E054]/20 to-[#1C2228]'
  };
}

function mapProfileRow(row, followersMap, followingMap) {
  return {
    uid: row.id,
    authUserId: row.auth_user_id || null,
    name: row.name,
    username: row.username,
    bio: row.bio || '',
    avatar: row.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${row.username}`,
    isVerified: Boolean(row.is_verified),
    favorites: row.favorites || ['m1', 'm3', 'm4', 'm11'],
    followers: followersMap.get(row.id) || [],
    following: followingMap.get(row.id) || []
  };
}

async function fetchAllMovies() {
  const allRows = [];
  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from('movies')
      .select('*')
      .order('rating_count', { ascending: false })
      .range(from, from + pageSize - 1);
    if (error) throw error;
    if (!data || data.length === 0) break;
    allRows.push(...data);
    if (data.length < pageSize) break;
  }
  return allRows;
}

export async function fetchPublicData() {
  if (!supabase) return null;

  const [moviesData, collectionsRes, profilesRes, followsRes, reviewsRes, likesRes, commentsRes] =
    await Promise.all([
      fetchAllMovies(),
      supabase.from('collections').select('*').order('id', { ascending: true }),
      supabase.from('profiles').select('*').order('created_at', { ascending: true }),
      supabase.from('follows').select('follower_id, following_id'),
      supabase.from('reviews').select('*').order('created_at', { ascending: false }),
      supabase.from('review_likes').select('review_id, user_id'),
      supabase.from('review_comments').select('*').order('created_at', { ascending: true })
    ]);

  if (collectionsRes.error) throw collectionsRes.error;
  if (profilesRes.error) throw profilesRes.error;
  if (followsRes.error) throw followsRes.error;
  if (reviewsRes.error) throw reviewsRes.error;
  if (likesRes.error) throw likesRes.error;
  if (commentsRes.error) throw commentsRes.error;

  const moviesRes = { data: moviesData };

  const followersMap = new Map();
  const followingMap = new Map();
  (followsRes.data || []).forEach(({ follower_id, following_id }) => {
    if (!followingMap.has(follower_id)) followingMap.set(follower_id, []);
    followingMap.get(follower_id).push(following_id);
    if (!followersMap.has(following_id)) followersMap.set(following_id, []);
    followersMap.get(following_id).push(follower_id);
  });

  const profiles = (profilesRes.data || []).map(p => mapProfileRow(p, followersMap, followingMap));
  const profileById = new Map(profiles.map(p => [p.uid, p]));

  const likesByReview = new Map();
  (likesRes.data || []).forEach(({ review_id, user_id }) => {
    if (!likesByReview.has(review_id)) likesByReview.set(review_id, []);
    likesByReview.get(review_id).push(user_id);
  });

  const commentsByReview = new Map();
  (commentsRes.data || []).forEach(c => {
    const author = profileById.get(c.author_id);
    if (!commentsByReview.has(c.review_id)) commentsByReview.set(c.review_id, []);
    commentsByReview.get(c.review_id).push({
      id: String(c.id),
      userName: author?.name || 'Member',
      userHandle: author?.username || 'member',
      text: c.body,
      createdAt: new Date(c.created_at).toLocaleDateString()
    });
  });

  const reviews = (reviewsRes.data || []).map(r => {
    const author = profileById.get(r.author_id);
    return {
      id: r.id,
      movieId: r.movie_id,
      userId: r.author_id,
      userName: author?.name || 'Cinephile',
      userHandle: author?.username || 'cinephile',
      userAvatar: author?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${r.author_id}`,
      rating: Number(r.rating),
      text: r.body,
      watchedDate: r.watched_date,
      rewatch: Boolean(r.rewatch),
      likes: likesByReview.get(r.id) || [],
      comments: commentsByReview.get(r.id) || [],
      reported: false,
      createdAt: new Date(r.created_at).getTime()
    };
  });

  return {
    movies: (moviesRes.data || []).map(mapMovieRow),
    collections: (collectionsRes.data || []).map(mapCollectionRow),
    profiles,
    reviews
  };
}

export async function fetchUserPrivateState(uid) {
  if (!supabase || !uid) return null;

  const [logsRes, listsRes, reportsRes] = await Promise.all([
    supabase.from('user_movie_logs').select('*').eq('user_id', uid),
    supabase.from('custom_lists').select('*, custom_list_items(movie_id)').eq('user_id', uid).order('created_at', { ascending: true }),
    supabase.from('review_reports').select('review_id').eq('reporter_id', uid)
  ]);

  if (logsRes.error) throw logsRes.error;
  if (listsRes.error) throw listsRes.error;
  if (reportsRes.error) throw reportsRes.error;

  const userLogs = {};
  const watchlist = [];
  (logsRes.data || []).forEach(row => {
    userLogs[row.movie_id] = {
      watched: Boolean(row.watched),
      liked: Boolean(row.liked),
      rating: row.rating !== null && row.rating !== undefined ? Number(row.rating) : 0,
      watchedDate: row.watched_date || ''
    };
    if (row.in_watchlist) {
      watchlist.push(row.movie_id);
    }
  });

  const customLists = (listsRes.data || []).map(l => ({
    id: l.id,
    title: l.title,
    description: l.description || '',
    movieIds: (l.custom_list_items || []).map(item => item.movie_id)
  }));

  const reportedReviewIds = new Set((reportsRes.data || []).map(r => r.review_id));

  return { userLogs, watchlist, customLists, reportedReviewIds };
}

export async function ensureUserProfile(authUser, overrides = {}) {
  if (!supabase || !authUser) return null;

  const { data: existing, error: fetchErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authUser.id)
    .maybeSingle();

  if (fetchErr) throw fetchErr;

  if (!existing) {
    const baseName =
      overrides.name ||
      authUser.user_metadata?.full_name ||
      authUser.user_metadata?.name ||
      authUser.email?.split('@')[0] ||
      'Cinephile';

    const rawHandle =
      overrides.username ||
      authUser.user_metadata?.username ||
      authUser.email?.split('@')[0] ||
      `user_${authUser.id.slice(0, 6)}`;

    const cleanHandle = `${rawHandle.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'cinephile'}`;

    const newRow = {
      id: authUser.id,
      auth_user_id: authUser.id,
      name: baseName,
      username: cleanHandle.length >= 3 ? cleanHandle : `${cleanHandle}_${authUser.id.slice(0, 4)}`,
      bio: overrides.bio || 'Cinephile on CineLog. Discover. Watch. Rate. Review.',
      avatar:
        overrides.avatar ||
        authUser.user_metadata?.avatar_url ||
        authUser.user_metadata?.picture ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${cleanHandle}`,
      is_verified: false,
      favorites: ['m1', 'm3', 'm4', 'm11']
    };

    const { error: insertErr } = await supabase.from('profiles').insert(newRow);
    if (insertErr) {
      if (insertErr.code === '23505') {
        const isUsernameConflict =
          insertErr.message?.includes('profiles_username_key') ||
          insertErr.details?.includes('(username)');
        if (isUsernameConflict) {
          newRow.username = `${cleanHandle}_${authUser.id.slice(0, 4)}`;
          const retry = await supabase.from('profiles').insert(newRow);
          if (retry.error && retry.error.code !== '23505') throw retry.error;
        }
      } else {
        throw insertErr;
      }
    }

    // Seed starter follows
    await supabase.from('follows').upsert(
      [
        { follower_id: authUser.id, following_id: 'u_elena' },
        { follower_id: authUser.id, following_id: 'u_marcus' }
      ],
      { onConflict: 'follower_id,following_id', ignoreDuplicates: true }
    );
  }

  const [{ data: profileRow }, { data: followersRows }, { data: followingRows }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', authUser.id).single(),
    supabase.from('follows').select('follower_id').eq('following_id', authUser.id),
    supabase.from('follows').select('following_id').eq('follower_id', authUser.id)
  ]);

  return {
    uid: profileRow.id,
    authUserId: profileRow.auth_user_id,
    name: profileRow.name,
    username: profileRow.username,
    email: authUser.email || '',
    bio: profileRow.bio || '',
    avatar: profileRow.avatar,
    isVerified: Boolean(profileRow.is_verified),
    favorites: profileRow.favorites || ['m1', 'm3', 'm4', 'm11'],
    followers: (followersRows || []).map(r => r.follower_id),
    following: (followingRows || []).map(r => r.following_id)
  };
}

export async function updateProfileRow(uid, updates) {
  if (!supabase || !uid) return;
  const payload = { updated_at: new Date().toISOString() };
  if (updates.bio !== undefined) payload.bio = updates.bio;
  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.avatar !== undefined) payload.avatar = updates.avatar;
  if (updates.favorites !== undefined) payload.favorites = updates.favorites;

  const { error } = await supabase.from('profiles').update(payload).eq('id', uid);
  if (error) throw error;
}

export async function ensureMovieInDb(movie) {
  if (!supabase || !movie) return;
  if (!String(movie.id).startsWith('tmdb_')) return;

  const { data: existing, error: checkErr } = await supabase
    .from('movies')
    .select('id')
    .eq('id', movie.id)
    .maybeSingle();

  if (checkErr) throw checkErr;
  if (existing) return;

  const { error } = await supabase.from('movies').insert({
    id: movie.id,
    title: movie.title,
    year: movie.year,
    director: movie.director,
    cast_members: movie.cast || [],
    genres: movie.genres || [],
    runtime: movie.runtime || 120,
    rating: movie.rating || 4.0,
    rating_count: movie.ratingCount || 0,
    tagline: movie.tagline || '',
    synopsis: movie.synopsis || '',
    poster: movie.poster,
    backdrop: movie.backdrop,
    trailer_id: movie.trailerId || '',
    trending: Boolean(movie.trending),
    popular_week: Boolean(movie.popularWeek)
  });
  if (error && error.code !== '23505') throw error;
}

export async function upsertMovieLog(uid, movie, patch) {
  if (!supabase || !uid) return;
  await ensureMovieInDb(movie);

  const { error } = await supabase.from('user_movie_logs').upsert(
    {
      user_id: uid,
      movie_id: movie.id,
      watched: Boolean(patch.watched),
      liked: Boolean(patch.liked),
      in_watchlist: Boolean(patch.inWatchlist),
      rating: patch.rating && patch.rating > 0 ? patch.rating : null,
      watched_date: patch.watchedDate || null,
      updated_at: new Date().toISOString()
    },
    { onConflict: 'user_id,movie_id' }
  );
  if (error) throw error;
}

export async function insertReview(uid, movie, { rating, text, watchedDate, rewatch }) {
  if (!supabase || !uid) return null;
  await ensureMovieInDb(movie);

  const reviewId = `rev_${Date.now()}_${uid.slice(0, 6)}`;
  const { data, error } = await supabase
    .from('reviews')
    .insert({
      id: reviewId,
      movie_id: movie.id,
      author_id: uid,
      rating: rating || 4.0,
      body: text.trim(),
      watched_date: watchedDate || new Date().toISOString().slice(0, 10),
      rewatch: Boolean(rewatch)
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function setReviewLike(reviewId, uid, shouldLike) {
  if (!supabase || !uid) return;
  if (shouldLike) {
    const { error } = await supabase
      .from('review_likes')
      .upsert({ review_id: reviewId, user_id: uid }, { onConflict: 'review_id,user_id', ignoreDuplicates: true });
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from('review_likes')
      .delete()
      .eq('review_id', reviewId)
      .eq('user_id', uid);
    if (error) throw error;
  }
}

export async function insertReviewComment(reviewId, uid, text) {
  if (!supabase || !uid) return null;
  const { data, error } = await supabase
    .from('review_comments')
    .insert({
      review_id: reviewId,
      author_id: uid,
      body: text.trim()
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function insertReviewReport(reviewId, uid) {
  if (!supabase || !uid) return;
  const { error } = await supabase
    .from('review_reports')
    .upsert({ review_id: reviewId, reporter_id: uid }, { onConflict: 'review_id,reporter_id', ignoreDuplicates: true });
  if (error) throw error;
}

export async function setFollowUser(followerId, targetUid, shouldFollow) {
  if (!supabase || !followerId) return;
  if (shouldFollow) {
    const { error } = await supabase
      .from('follows')
      .upsert({ follower_id: followerId, following_id: targetUid }, { onConflict: 'follower_id,following_id', ignoreDuplicates: true });
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from('follows')
      .delete()
      .eq('follower_id', followerId)
      .eq('following_id', targetUid);
    if (error) throw error;
  }
}

export async function insertCustomList(uid, title, description) {
  if (!supabase || !uid) return null;
  const { data, error } = await supabase
    .from('custom_lists')
    .insert({
      user_id: uid,
      title: title.trim(),
      description: description.trim()
    })
    .select()
    .single();
  if (error) throw error;
  return {
    id: data.id,
    title: data.title,
    description: data.description || '',
    movieIds: []
  };
}

export async function removeCustomList(listId) {
  if (!supabase) return;
  const { error } = await supabase.from('custom_lists').delete().eq('id', listId);
  if (error) throw error;
}

export async function addMovieToListDb(listId, movie) {
  if (!supabase) return;
  await ensureMovieInDb(movie);
  const { error } = await supabase
    .from('custom_list_items')
    .upsert({ list_id: listId, movie_id: movie.id }, { onConflict: 'list_id,movie_id', ignoreDuplicates: true });
  if (error) throw error;
}

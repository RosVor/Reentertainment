import { searchMovies, getTrendingMovies, getSimilarMovies } from './api';
import { getFavourites, getWatched, toBrief } from './storage';

const AI_URL = process.env.REACT_APP_AI_URL;

// 1. Take a query and find candidates from TMDB (search, trending, similar to watched)
const getCandidates = async (query, watched) => {
  const seeds = watched
    .filter((m) => (m.rating ?? 7) >= 7)
    .sort((a, b) => b.watchedAt - a.watchedAt)
    .slice(0, 3);

  const [found, trending, ...similar] = await Promise.all([
    searchMovies(query),
    getTrendingMovies(),
    ...seeds.map((m) => getSimilarMovies(m.id)),
  ]);

  const seen = new Set(watched.map((m) => m.id));
  const result = [];
  const pool = [
    ...(found || []).slice(0, 5),
    ...similar.flatMap((list) => (list || []).slice(0, 10)),
    ...(trending || []).slice(0, 10),
  ];
  for (const movie of pool) {
    if (seen.has(movie.id)) continue;
    seen.add(movie.id);
    result.push(movie);
  }
  return result.slice(0, 40);
};

// 2. Choose and explain recommendations via AI
export const getRecommendations = async (query) => {
  const watched = getWatched();
  const favourites = getFavourites();
  const rawCandidates = await getCandidates(query, watched);

  const response = await fetch(AI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query,
      watched: watched.slice(-30).map(({ title, year, genres, rating }) => ({
        title, year, genres, rating,
      })),
      watchlist: favourites.slice(-30).map((m) => toBrief(m)),
      candidates: rawCandidates.map((m) => toBrief(m, true)),
    }),
  });
  if (!response.ok) throw new Error(`AI request failed: ${response.status}`);

  const { recommendations } = await response.json();

  // 3. Check that the recommended movies are still in the candidates list (they may have been filtered out)
  const byId = new Map(rawCandidates.map((m) => [m.id, m]));
  return (recommendations || [])
    .filter((r) => byId.has(r.id))
    .map((r) => ({ movie: byId.get(r.id), reason: r.reason }));
};

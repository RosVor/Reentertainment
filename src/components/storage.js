const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};
export const removeFavourite = (id) => {
  const list = getFavourites().filter((m) => m.id !== id);
  localStorage.setItem('favourites', JSON.stringify(list));
  return list;
};
export const getFavourites = () => read('favourites');
export const getWatched = () => read('watched');

export const getWatchedEntry = (id) => getWatched().find((m) => m.id === id);

export const markWatched = (movie, rating = null) => {
  const list = getWatched().filter((m) => m.id !== movie.id);
  list.push({
    id: movie.id,
    title: movie.title,
    year: (movie.release_date || '').slice(0, 4),
    genres: (movie.genres || []).map((g) => g.name),
    rating, // 1–10 або null
    watchedAt: Date.now(),
  });
  localStorage.setItem('watched', JSON.stringify(list));
};

export const removeWatched = (id) => {
  const list = getWatched().filter((m) => m.id !== id);
  localStorage.setItem('watched', JSON.stringify(list));
};
const GENRES = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
  99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
  27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance',
  878: 'Science Fiction', 10770: 'TV Movie', 53: 'Thriller', 10752: 'War',
  37: 'Western',
};

export const toBrief = (m, withOverview = false) => ({
  id: m.id,
  title: m.title,
  year: (m.release_date || '').slice(0, 4),
  genres: m.genres
    ? m.genres.map((g) => g.name)
    : (m.genre_ids || []).map((id) => GENRES[id]).filter(Boolean),
  ...(withOverview && m.overview ? { overview: m.overview.slice(0, 160) } : {}),
});

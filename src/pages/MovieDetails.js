import React, { useEffect, useState } from 'react';
import { useParams, Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { getMovieDetails } from '../components/api';
import '../style/MovieDetails.css';
import '../style/main.css';
import {
  markWatched,
  getWatchedEntry,
  removeWatched,
  getFavourites,
  removeFavourite,
} from '../components/storage';

const MovieDetails = () => {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // 1. Усі стани разом, нагорі
  const [movieDetails, setMovieDetails] = useState(null);
  const [rating, setRating] = useState('');
  const [watchedEntry, setWatchedEntry] = useState(null);
  const [isFavourite, setIsFavourite] = useState(false);

  // 2. Усі useEffect разом
  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        const details = await getMovieDetails(movieId);
        setMovieDetails(details);
      } catch (error) {
        console.error('Error fetching movie details:', error);
      }
    };
    fetchMovieDetails();
  }, [movieId]);

  useEffect(() => {
    const id = Number(movieId);
    setWatchedEntry(getWatchedEntry(id) || null);
    setIsFavourite(getFavourites().some((m) => m.id === id));
  }, [movieId]);

  // 3. Лише після всіх хуків можна робити ранній return
  if (!movieDetails) {
    return <div>Loading...</div>;
  }

  // 4. Обробники
  const addToFavourite = () => {
    const favourites = getFavourites();
    if (!favourites.some((m) => m.id === movieDetails.id)) {
      favourites.push(movieDetails);
      localStorage.setItem('favourites', JSON.stringify(favourites));
    }
  };

  const toggleFavourite = () => {
    if (isFavourite) {
      removeFavourite(movieDetails.id);
      setIsFavourite(false);
    } else {
      addToFavourite();
      setIsFavourite(true);
    }
  };

  const handleWatched = () => {
    markWatched(movieDetails, rating ? Number(rating) : null);
    setWatchedEntry(getWatchedEntry(movieDetails.id));
  };

  const handleUnwatch = () => {
    removeWatched(movieDetails.id);
    setWatchedEntry(null);
  };

  const backLinkHref = location.state?.from ?? '/';

  return (
    <div className="movie-details-container">
      <button className="button-return" onClick={() => navigate(backLinkHref)}>
        Return
      </button>

      <button className="button-favourite" onClick={toggleFavourite}>
        {isFavourite ? 'Remove from favourite' : 'Add to favourite'}
      </button>

      <select value={rating} onChange={(e) => setRating(e.target.value)}>
        <option value="">Rating</option>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>

      <button className="button-favourite" onClick={handleWatched}>
        {watchedEntry ? 'Update rating' : 'Mark as watched'}
      </button>

      {watchedEntry && (
        <>
          <span>
            Watched{watchedEntry.rating ? ` · ${watchedEntry.rating}/10` : ''}
          </span>
          <button className="button-favourite" onClick={handleUnwatch}>
            Unmark
          </button>
        </>
      )}

      <div className="movies-details">
        <img
          src={`https://image.tmdb.org/t/p/w500${movieDetails.poster_path}`}
          alt={movieDetails.title}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://source.unsplash.com/random/500x750';
          }}
          className="movie-det-poster"
        />
        <div className="movies-details-info">
          <h2 className="movies-details-name">{movieDetails.title}</h2>
          <p>User Score: {movieDetails.vote_average}</p>
          <h3>Overview</h3>
          <p>{movieDetails.overview}</p>
          <h4>Genres</h4>
          <p>{movieDetails.genres.map((genre) => genre.name).join(', ')}</p>
        </div>
      </div>

      <nav>
        <h4>Additional information</h4>
        <ul className="movies-details-list">
          <li className="movies-details-item">
            <Link to={`/movies/${movieId}/cast`} className="additional-info-link">
              Cast
            </Link>
          </li>
          <li className="movies-details-item">
            <Link to={`/movies/${movieId}/reviews`} className="additional-info-link">
              Reviews
            </Link>
          </li>
        </ul>
      </nav>

      <Outlet />
    </div>
  );
};

export default MovieDetails;
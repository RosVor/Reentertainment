import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { getRecommendations } from '../components/aiApi';
import '../style/main.css';
import '../style/MoviesList.css';

const Recommendations = () => {
  const [query, setQuery] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    try {
      setItems(await getRecommendations(query.trim()));
    } catch (err) {
      console.error(err);
      setError('Could not get recommendations. Try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="div-main">
      <h2>AI Recommendations</h2>
      <form onSubmit={handleSubmit} className="search-form">
        <input
          type="text"
          maxLength={300}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="search-input"
          placeholder="e.g. a tense sci-fi like Interstellar, but shorter"
        />
        <button type="submit" className="search-button" disabled={loading}>
          {loading ? 'Thinking...' : 'Recommend'}
        </button>
      </form>

      {error && <p>{error}</p>}

      <ul className="movies-list">
        {items.map(({ movie, reason }) => (
          <li key={movie.id} className="movies-list-item">
            <Link to={`/movies/${movie.id}`} className="movies-list-link">
              <div className="movies-list-card">
                <img
                  src={
                    movie.poster_path
                      ? `https://image.tmdb.org/t/p/w200${movie.poster_path}`
                      : 'https://via.placeholder.com/200x300?text=No+poster'
                  }
                  alt={movie.title}
                  className="movies-list-poster"
                />
                <p className="movies-list-title">{movie.title}</p>
                <p>{reason}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Recommendations;

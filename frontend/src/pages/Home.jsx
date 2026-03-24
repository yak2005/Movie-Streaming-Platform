import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import MovieCard from '../components/MovieCard';
import { useAuth } from '../context/AuthContext';

const GENRES = ['All', 'Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Romance', 'Thriller', 'Animation', 'Documentary'];

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('All');
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    fetchMovies();
    if (user) fetchRecommendations();
  }, [user]);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/movies/movies');
      setMovies(res.data.movies || []);
    } catch (err) {
      setError('Failed to load movies. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendations = async () => {
    try {
      const res = await api.get(`/api/recommendations/recommend/${user.id}`);
      setRecommendations(res.data.recommendations || []);
    } catch (err) {
      // recommendations are optional
    }
  };

  const filtered = movies.filter((m) => {
    const matchSearch = m.title.toLowerCase().includes(search.toLowerCase());
    const matchGenre = genre === 'All' || m.genre === genre;
    return matchSearch && matchGenre;
  });

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="hero-tag">🎬 Premium Streaming</div>
        <h1>
          Stream Unlimited <span className="highlight">Movies</span>
        </h1>
        <p>Discover thousands of movies. Watch anytime, anywhere. Personalized recommendations just for you.</p>
        <div className="hero-actions">
          {user ? (
            <Link to="/" className="btn btn-primary">Browse Movies ↓</Link>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary">Get Started Free</Link>
              <Link to="/login" className="btn btn-secondary">Sign In</Link>
            </>
          )}
        </div>
      </section>

      {/* Movies */}
      <section className="movies-section">
        <div className="section-header">
          <h2 className="section-title">All Movies</h2>
          {user?.role === 'admin' && (
            <Link to="/add-movie" className="btn btn-primary btn-sm">+ Add Movie</Link>
          )}
        </div>

        {/* Search & Filter */}
        <div className="search-bar-wrapper">
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search movies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              id="search-input"
            />
          </div>
          <select
            className="genre-filter"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            id="genre-select"
          >
            {GENRES.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>

        {/* Movies Grid */}
        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : error ? (
          <div className="empty-state">
            <div className="empty-icon">⚠️</div>
            <h3>Backend not reachable</h3>
            <p>{error}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎬</div>
            <h3>No movies found</h3>
            <p>Try a different search or genre, or ask an admin to add movies.</p>
          </div>
        ) : (
          <div className="movies-grid">
            {filtered.map((movie) => (
              <MovieCard key={movie._id} movie={movie} />
            ))}
          </div>
        )}
      </section>

      {/* Recommendations */}
      {user && recommendations.length > 0 && (
        <section className="recommendations-section">
          <div className="section-header">
            <h2 className="section-title">Recommended for You</h2>
          </div>
          <div className="rec-grid">
            {recommendations.map((movie) => (
              <MovieCard key={movie._id} movie={movie} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

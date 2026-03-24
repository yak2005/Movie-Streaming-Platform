import { useNavigate } from 'react-router-dom';

export default function MovieCard({ movie }) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/movie/${movie._id}`);
  };

  const getProxiedImage = (url) => {
    if (!url) return null;
    url = url.replace('http://localhost:8080', '');
    if (url.includes('/api/proxy-image') || url.startsWith('/api/')) return url;
    return `/api/proxy-image?url=${encodeURIComponent(url)}`;
  };

  return (
    <div className="movie-card" onClick={handleClick} role="button" tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
    >
      <div className="movie-card-thumb">
        <img
          src={getProxiedImage(movie.thumbnail) || `https://picsum.photos/seed/${movie._id}/300/533`}
          alt={movie.title}
          onError={(e) => {
            e.target.src = `https://picsum.photos/seed/${movie.title}/300/533`;
          }}
        />
        <div className="movie-card-overlay">
          <button className="play-btn" aria-label="Play movie">▶</button>
        </div>
      </div>
      <div className="movie-card-body">
        <h3 className="movie-card-title">{movie.title}</h3>
        <div className="movie-card-meta">
          <span className="movie-genre-badge">{movie.genre}</span>
          {movie.rating > 0 && (
            <span className="movie-rating">★ {movie.rating}</span>
          )}
        </div>
      </div>
    </div>
  );
}

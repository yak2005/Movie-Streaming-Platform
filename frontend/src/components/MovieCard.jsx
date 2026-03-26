import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function MovieCard({ movie }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleClick = () => {
    if (movie.requiresSubscription && (!user || !user.isSubscribed)) {
      navigate('/subscription');
    } else {
      navigate(`/movie/${movie._id}`);
    }
  };

  const getProxiedImage = (url) => {
    if (!url) return null;
    url = url.replace('http://localhost:8080', '');
    if (url.includes('/api/proxy-image') || url.startsWith('/api/')) return url;
    return `/api/proxy-image?url=${encodeURIComponent(url)}`;
  };

  return (
    <div className="movie-card-modern" onClick={handleClick} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && handleClick()}>
      <div className="movie-poster-wrapper">
        <img
          src={getProxiedImage(movie.thumbnail) || `https://picsum.photos/seed/${movie._id}/300/450`}
          alt={movie.title}
          className="movie-poster-img"
          onError={(e) => { e.target.src = `https://picsum.photos/seed/${movie.title}/300/450`; }}
        />
        <div className="movie-poster-overlay">
          <div className="play-button-glow">
             <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          </div>
        </div>
        <div className="movie-badge-top" style={{ display: 'flex', gap: '8px' }}>
          {movie.requiresSubscription && (
            <span className="premium-badge" style={{ background: '#eab308', color: '#000', padding: '2px 6px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
              Premium 🔒
            </span>
          )}
          {movie.rating > 0 && <span className="rating-badge">★ {movie.rating}</span>}
        </div>
      </div>
      <div className="movie-info-clean">
        <h3 className="movie-title-clean">{movie.title}</h3>
        <p className="movie-genre-clean">{movie.genre} • {movie.year || new Date().getFullYear()}</p>
      </div>
    </div>
  );
}

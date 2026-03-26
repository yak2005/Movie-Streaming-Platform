import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const GENRES = ['Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Romance', 'Thriller', 'Animation', 'Documentary'];

export default function AddMovie() {
  const [form, setForm] = useState({
    title: '',
    genre: 'Action',
    description: '',
    videoUrl: '',
    thumbnail: '',
    year: new Date().getFullYear(),
    duration: '2h 0m',
    rating: 0,
    requiresSubscription: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.genre || !form.description || !form.videoUrl) {
      setError('Title, genre, description, and video URL are required.');
      return;
    }
    try {
      setLoading(true);
      await api.post('/api/movies/movies', form);
      setSuccess('🎬 Movie added successfully!');
      setTimeout(() => navigate('/'), 1200);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add movie. Check your admin token.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-movie-page">
      <div className="add-movie-card">
        <h1 className="page-title">🎬 Add New Movie</h1>
        <p className="page-subtitle">Fill in the details to add a movie to the catalog.</p>

        {error && <div className="error-box">{error}</div>}
        {success && <div className="success-box">{success}</div>}

        <form onSubmit={handleSubmit} className="add-movie-form">
          <div className="form-section-main">
            <h3 className="section-heading">Basic Information</h3>
            <div className="form-group">
              <label className="form-label" htmlFor="title">Movie Title *</label>
              <input id="title" name="title" type="text" className="form-input form-input-large" placeholder="e.g. The Dark Knight" value={form.title} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="description">Description *</label>
              <textarea id="description" name="description" className="form-input form-textarea" placeholder="Write a compelling synopsis..." value={form.description} onChange={handleChange} required />
            </div>

            <h3 className="section-heading">Media Links</h3>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="videoUrl">Video URL *</label>
                <input id="videoUrl" name="videoUrl" type="url" className="form-input" placeholder="https://example.com/movie.mp4" value={form.videoUrl} onChange={handleChange} required />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="thumbnail">Thumbnail Poster URL</label>
                <input id="thumbnail" name="thumbnail" type="url" className="form-input" placeholder="https://example.com/poster.jpg" value={form.thumbnail} onChange={handleChange} />
              </div>
            </div>
          </div>

          <div className="form-section-sidebar">
            <h3 className="section-heading">Meta Details</h3>
            
            <div className="form-group">
              <label className="form-label" htmlFor="add-genre">Genre *</label>
              <select id="add-genre" name="genre" className="form-select" value={form.genre} onChange={handleChange}>
                {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="year">Release Year</label>
              <input id="year" name="year" type="number" className="form-input" placeholder="2024" value={form.year} onChange={handleChange} min="1900" max="2030" />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="duration">Duration</label>
              <input id="duration" name="duration" type="text" className="form-input" placeholder="2h 30m" value={form.duration} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="rating">IMDb Rating</label>
              <input id="rating" name="rating" type="number" className="form-input" placeholder="8.5" value={form.rating} onChange={handleChange} min="0" max="10" step="0.1" />
            </div>

            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input id="requiresSubscription" name="requiresSubscription" type="checkbox" checked={form.requiresSubscription} onChange={handleChange} style={{ width: '20px', height: '20px' }} />
              <label className="form-label" htmlFor="requiresSubscription" style={{ margin: 0, cursor: 'pointer' }}>Requires Subscription (Premium)</label>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="form-submit" id="add-movie-btn" disabled={loading}>
              {loading ? 'Publishing...' : 'Publish Movie'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

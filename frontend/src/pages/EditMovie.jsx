import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const GENRES = ['Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Romance', 'Thriller', 'Animation', 'Documentary'];

export default function EditMovie() {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    fetchMovie();
  }, [id]);

  const fetchMovie = async () => {
    try {
      const res = await api.get(`/api/movies/movies/${id}`);
      setForm(res.data.movie);
    } catch (err) {
      setError('Movie not found or failed to load.');
    } finally {
      setLoading(false);
    }
  };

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
      setSaving(true);
      await api.put(`/api/movies/movies/${id}`, form);
      setSuccess('🎬 Movie updated successfully!');
      setTimeout(() => navigate(`/movie/${id}`), 1200);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update movie. Check your admin token.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  if (!form) return (
    <div className="add-movie-page">
      <div className="empty-state">
        <div className="empty-icon">⚠️</div>
        <h3>Movie not found</h3>
        <p>{error}</p>
      </div>
    </div>
  );

  return (
    <div className="add-movie-page">
      <div className="add-movie-card">
        <h1 className="page-title">✏️ Edit Movie</h1>
        <p className="page-subtitle">Update the details for this movie.</p>

        {error && <div className="error-box">{error}</div>}
        {success && <div className="success-box">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="title">Movie Title *</label>
            <input
              id="title"
              name="title"
              type="text"
              className="form-input"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="edit-genre">Genre *</label>
            <select
              id="edit-genre"
              name="genre"
              className="form-select"
              value={form.genre}
              onChange={handleChange}
            >
              {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
              {!GENRES.includes(form.genre) && <option value={form.genre}>{form.genre}</option>}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              className="form-input form-textarea"
              value={form.description}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="videoUrl">Video URL *</label>
            <input
              id="videoUrl"
              name="videoUrl"
              type="url"
              className="form-input"
              value={form.videoUrl}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="thumbnail">Thumbnail URL</label>
            <input
              id="thumbnail"
              name="thumbnail"
              type="url"
              className="form-input"
              value={form.thumbnail || ''}
              onChange={handleChange}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="year">Year</label>
              <input
                id="year"
                name="year"
                type="number"
                className="form-input"
                value={form.year || ''}
                onChange={handleChange}
                min="1900"
                max="2030"
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="duration">Duration</label>
              <input
                id="duration"
                name="duration"
                type="text"
                className="form-input"
                value={form.duration || ''}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="rating">Rating</label>
              <input
                id="rating"
                name="rating"
                type="number"
                className="form-input"
                value={form.rating || ''}
                onChange={handleChange}
                min="0"
                max="10"
                step="0.1"
              />
            </div>
          </div>

          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '15px' }}>
            <input
              id="requiresSubscription"
              name="requiresSubscription"
              type="checkbox"
              checked={!!form.requiresSubscription}
              onChange={handleChange}
              style={{ width: '20px', height: '20px' }}
            />
            <label className="form-label" htmlFor="requiresSubscription" style={{ margin: 0, cursor: 'pointer' }}>
              Requires Subscription (Premium)
            </label>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving}>
              {saving ? 'Saving...' : '💾 Save Changes'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(`/movie/${id}`)}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const getYoutubeId = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

export default function MovieDetails() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [streamData, setStreamData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState('');
  
  // Audio track states
  const [extractingAudio, setExtractingAudio] = useState(false);
  const [audioTracks, setAudioTracks] = useState([]);
  const [selectedTrack, setSelectedTrack] = useState(0);
  const [audioUrl, setAudioUrl] = useState(null);
  const videoRef = useRef(null);
  const audioRef = useRef(null);
  
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchMovie();
  }, [id]);

  const getProxiedImage = (url) => {
    if (!url) return null;
    url = url.replace('http://localhost:8080', '');
    if (url.includes('/api/proxy-image') || url.startsWith('/api/')) return url;
    return `/api/proxy-image?url=${encodeURIComponent(url)}`;
  };

  const fetchMovie = async () => {
    try {
      const res = await api.get(`/api/movies/movies/${id}`);
      setMovie(res.data.movie);
    } catch (err) {
      setError('Movie not found or service unavailable.');
    } finally {
      setLoading(false);
    }
  };

  const handleStream = async () => {
    setStreaming(true);
    try {
      const userId = user?.id || 'guest';
      const res = await api.get(`/api/stream/stream/${id}?userId=${userId}`);
      setStreamData(res.data);
    } catch (err) {
      // Fallback: use movie's videoUrl directly
      if (movie?.videoUrl) {
        setStreamData({ streamUrl: movie.videoUrl, title: movie.title });
      } else {
        setError('Streaming service unavailable.');
      }
    } finally {
      setStreaming(false);
    }
  };

  // Fetch available audio tracks for local files
  useEffect(() => {
    const streamUrl = streamData?.streamUrl || streamData?.videoUrl || movie?.videoUrl;
    if (streamUrl && !getYoutubeId(streamUrl) && streamUrl.includes('/uploads/')) {
      const filename = streamUrl.split('/').pop();
      api.get(`/api/stream/stream/tracks/${filename}`)
        .then(res => setAudioTracks(res.data.tracks || []))
        .catch(err => console.error('Failed to fetch audio tracks:', err));
    }
  }, [streamData, movie]);

  const handleTrackChange = async (e) => {
    const trackId = parseInt(e.target.value, 10);
    setSelectedTrack(trackId);
    
    const selectedTrackObj = audioTracks.find(t => t.id === trackId) || audioTracks.find(t => t.index === trackId);
    
    // Track 0 means default embedded audio
    if (trackId === 0 || !selectedTrackObj) {
      setAudioUrl(null);
      if (videoRef.current) videoRef.current.muted = false;
      return;
    }
    
    const streamUrl = streamData?.streamUrl || streamData?.videoUrl || movie?.videoUrl;
    const filename = streamUrl.split('/').pop();
    
    try {
      setExtractingAudio(true);
      if (videoRef.current) videoRef.current.pause(); // Pause video while extracting
      
      const res = await api.post('/api/stream/stream/extract-audio', { 
        filename, 
        trackIndex: trackId,
        codec: selectedTrackObj.codec
      });
      setAudioUrl(res.data.audioUrl);
      
      // Mute the video so we only hear the separate audio
      if (videoRef.current) {
        videoRef.current.muted = true;
      }
    } catch (err) {
      setError('Failed to extract audio track.');
    } finally {
      setExtractingAudio(false);
    }
  };

  // Video/Audio synchronization logic
  const syncAudioTime = () => {
    if (audioRef.current && videoRef.current && audioUrl) {
      if (Math.abs(audioRef.current.currentTime - videoRef.current.currentTime) > 0.3) {
        audioRef.current.currentTime = videoRef.current.currentTime;
      }
    }
  };

  const handleVideoPlay = () => { 
    if (audioRef.current && audioUrl) {
      syncAudioTime();
      audioRef.current.play().catch(e => console.warn('Audio play blocked:', e)); 
    }
  };
  const handleVideoPause = () => { if (audioRef.current && audioUrl) audioRef.current.pause(); };
  const handleVideoSeeked = (e) => { 
    if (audioRef.current && audioUrl && isFinite(e.target.currentTime)) {
      audioRef.current.currentTime = e.target.currentTime; 
    }
  };
  const handleVideoWaiting = () => { if (audioRef.current && audioUrl) audioRef.current.pause(); };
  const handleVideoPlaying = () => { 
    if (audioRef.current && audioUrl) {
      syncAudioTime();
      audioRef.current.play().catch(e => console.warn('Audio play blocked:', e));
    }
  };
  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this movie?')) return;
    try {
      await api.delete(`/api/movies/movies/${id}`);
      navigate('/');
    } catch (err) {
      console.error(err);
      setError(`Failed to delete movie: ${err.message}. ${err.response?.data?.error || ''}`);
    }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (error && !movie) return <div className="loading">{error}</div>;

  return (
    <div className="movie-details-page">
      {movie && (
        <>
          {/* Movie Hero */}
          <div className="movie-hero">
            <div className="movie-poster">
              <img
                src={getProxiedImage(movie.thumbnail) || `https://picsum.photos/seed/${movie._id}/360/640`}
                alt={movie.title}
                onError={(e) => {
                  e.target.src = `https://picsum.photos/seed/${movie.title}/360/640`;
                }}
              />
            </div>

            <div className="movie-info">
              <h1>{movie.title}</h1>
              <div className="movie-badges">
                <span className="badge badge-genre">{movie.genre}</span>
                {movie.year && <span className="badge badge-year">{movie.year}</span>}
                {movie.duration && <span className="badge badge-year">⏱ {movie.duration}</span>}
                {movie.rating > 0 && <span className="badge badge-rating">★ {movie.rating}/10</span>}
              </div>

              <p className="movie-description">{movie.description}</p>

              <div className="movie-actions">
                {!streamData ? (
                  <button
                    id="watch-btn"
                    className="btn btn-primary"
                    onClick={handleStream}
                    disabled={streaming}
                  >
                    {streaming ? '▶ Loading...' : '▶ Watch Now'}
                  </button>
                ) : (
                  <button className="btn btn-secondary" onClick={() => setStreamData(null)}>
                    ✕ Close Player
                  </button>
                )}

                {user?.role === 'admin' && (
                  <>
                    <button
                      id="edit-movie-btn"
                      className="btn btn-secondary"
                      onClick={() => navigate(`/edit-movie/${id}`)}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      id="delete-movie-btn"
                      className="btn btn-danger"
                      onClick={handleDelete}
                    >
                      🗑 Delete
                    </button>
                  </>
                )}
              </div>

              {error && <div className="error-box" style={{ marginTop: 16 }}>{error}</div>}
            </div>
          </div>

          {/* Video Player */}
          {streamData && (
            <div className="video-section">
              <h2>Now Playing: {streamData.title || movie.title}</h2>
              <div className="video-wrapper">
                {getYoutubeId(streamData.streamUrl || streamData.videoUrl) ? (
                  <iframe
                    width="100%"
                    height="100%"
                    src={`https://www.youtube.com/embed/${getYoutubeId(streamData.streamUrl || streamData.videoUrl)}?autoplay=1`}
                    title={streamData.title || movie.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                ) : (
                  <div style={{ position: 'relative' }}>
                    <video
                      ref={videoRef}
                      controls
                      autoPlay
                      id="video-player"
                      src={(streamData.streamUrl || streamData.videoUrl || '').replace('http://localhost:8080', '')}
                      onPlay={handleVideoPlay}
                      onPause={handleVideoPause}
                      onSeeked={handleVideoSeeked}
                      onTimeUpdate={syncAudioTime}
                      onWaiting={handleVideoWaiting}
                      onPlaying={handleVideoPlaying}
                      muted={selectedTrack !== 0}
                      onError={(e) => {
                        // If video fails, show the URL as a link
                        setError('Cannot play video directly. Try opening the URL manually.');
                      }}
                      style={{ width: '100%' }}
                    >
                      Your browser does not support video playback.
                    </video>
                    
                    {audioUrl && (
                      <audio 
                        ref={audioRef} 
                        src={audioUrl.replace('http://localhost:8080', '')} 
                        style={{ display: 'none' }} 
                        autoPlay={false}
                      />
                    )}
                    
                    {audioTracks.length > 1 && (
                      <div className="audio-track-selector" style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <label htmlFor="audio-track" style={{ fontWeight: 600 }}>🔊 Language/Audio:</label>
                        <select 
                          id="audio-track" 
                          value={selectedTrack} 
                          onChange={handleTrackChange}
                          disabled={extractingAudio}
                          style={{ padding: '6px', borderRadius: '4px', backgroundColor: '#333', color: '#fff', border: '1px solid #555', cursor: 'pointer' }}
                        >
                          {audioTracks.map((track, i) => (
                            <option key={track.id} value={track.index}>
                              {track.language || track.codec || `Track ${i + 1}`}
                            </option>
                          ))}
                        </select>
                        {extractingAudio && <span style={{ fontSize: '0.85rem', color: '#ffb74d' }}>Extracting track, please wait...</span>}
                      </div>
                    )}
                  </div>
                )}
              </div>
              {streamData.streamUrl && (
                <p style={{ marginTop: 10, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Stream URL:&nbsp;
                  <a href={streamData.streamUrl} target="_blank" rel="noreferrer"
                    style={{ color: 'var(--primary)' }}>
                    Open in new tab ↗
                  </a>
                </p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

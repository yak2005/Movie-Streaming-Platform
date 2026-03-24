const axios = require('axios');
const WatchHistory = require('../models/WatchHistory');
const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs');

const MOVIE_SERVICE_URL = process.env.MOVIE_SERVICE_URL || 'http://movie-service:3002';

// @desc   Stream a movie
// @route  GET /stream/:movieId
const streamMovie = async (req, res) => {
  try {
    const { movieId } = req.params;
    const userId = req.query.userId || 'anonymous';

    // Fetch movie details from movie service
    let movie = null;
    try {
      const response = await axios.get(`${MOVIE_SERVICE_URL}/movies/${movieId}`);
      movie = response.data.movie;
    } catch (err) {
      // If movie service is not reachable, return simulated data
      console.warn('Could not reach movie service, using simulated data');
      movie = {
        _id: movieId,
        title: 'Sample Movie',
        genre: 'Action',
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4'
      };
    }

    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }

    // Save watch history
    await WatchHistory.create({
      userId,
      movieId,
      genre: movie.genre || '',
      videoUrl: movie.videoUrl || '',
      title: movie.title || ''
    });

    res.json({
      message: 'Stream ready',
      movieId,
      title: movie.title,
      genre: movie.genre,
      videoUrl: movie.videoUrl,
      streamUrl: movie.videoUrl,
      streamType: 'direct',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Stream error:', error.message);
    res.status(500).json({ error: 'Server error starting stream' });
  }
};

// @desc   Get watch history for a user
// @route  GET /stream/history/:userId
const getWatchHistory = async (req, res) => {
  try {
    const history = await WatchHistory.find({ userId: req.params.userId })
      .sort({ watchedAt: -1 })
      .limit(20);
    res.json({ history });
  } catch (error) {
    console.error('Watch history error:', error.message);
    res.status(500).json({ error: 'Error fetching watch history' });
  }
};

// @desc   Get audio tracks for a file
// @route  GET /stream/tracks/:filename
const getAudioTracks = async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(__dirname, '..', 'uploads', filename);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found on server' });
    }
    
    ffmpeg.ffprobe(filePath, (err, metadata) => {
      if (err) {
        console.error('ffprobe error:', err);
        return res.status(500).json({ error: 'Failed to probe file for audio tracks' });
      }
      
      const audioStreams = metadata.streams.filter(s => s.codec_type === 'audio');
      const tracks = audioStreams.map((s, idx) => ({
        index: s.index, // Actual FFmpeg stream index
        id: idx, // Simple 0-based index for the frontend to list
        language: s.tags?.language || s.tags?.title || `Track ${idx + 1}`,
        codec: s.codec_name
      }));
      
      res.json({ tracks });
    });
  } catch (error) {
    console.error('Tracks error:', error.message);
    res.status(500).json({ error: 'Server error processing tracks' });
  }
};

// @desc   Extract an audio track
// @route  POST /stream/extract-audio
const extractAudio = async (req, res) => {
  try {
    const { filename, trackIndex, codec } = req.body;
    
    if (!filename || trackIndex === undefined) {
      return res.status(400).json({ error: 'Missing filename or trackIndex' });
    }
    
    const inputPath = path.join(__dirname, '..', 'uploads', filename);
    const outputFilename = `${filename}_audio_${trackIndex}.m4a`;
    const outputPath = path.join(__dirname, '..', 'uploads', outputFilename);
    
    if (!fs.existsSync(inputPath)) {
      return res.status(404).json({ error: 'Original file not found' });
    }
    
    const audioUrl = `/api/uploads/${outputFilename}`;
    
    // If we've already extracted it, just return the URL
    if (fs.existsSync(outputPath)) {
      return res.json({ message: 'Track already extracted', audioUrl });
    }
    
    const outputOptions = [`-map 0:${trackIndex}`];
    // Force web-compatible AAC if the original codec is not AAC
    if (codec === 'aac') {
      outputOptions.push('-c:a', 'copy');
    } else {
      // Transcode anything else to AAC 192k for best browser compatibility
      outputOptions.push('-c:a', 'aac', '-b:a', '192k');
    }
    
    // Extract using ffmpeg
    ffmpeg(inputPath)
      .outputOptions(outputOptions)
      .save(outputPath)
      .on('end', () => {
        res.json({ message: 'Extraction complete', audioUrl });
      })
      .on('error', (err) => {
        console.error('FFmpeg extraction error:', err);
        res.status(500).json({ error: 'Failed to extract audio track' });
      });
      
  } catch (error) {
    console.error('Extraction catch error:', error.message);
    res.status(500).json({ error: 'Server error during extraction' });
  }
};

module.exports = { streamMovie, getWatchHistory, getAudioTracks, extractAudio };

const Movie = require('../models/Movie');

// @desc   Create a movie (admin only)
// @route  POST /movies
const createMovie = async (req, res) => {
  try {
    const { title, genre, description, videoUrl, thumbnail, year, duration, rating, requiresSubscription } = req.body;

    if (!title || !genre || !description || !videoUrl) {
      return res.status(400).json({ error: 'Title, genre, description, and videoUrl are required' });
    }

    const movie = await Movie.create({
      title,
      genre,
      description,
      videoUrl,
      thumbnail,
      year,
      duration,
      rating,
      requiresSubscription: requiresSubscription || false,
      createdBy: req.user.id || req.user._id
    });

    res.status(201).json({ message: 'Movie created successfully', movie });
  } catch (error) {
    console.error('Create movie error:', error.message);
    res.status(500).json({ error: 'Server error creating movie' });
  }
};

// @desc   Get all movies
// @route  GET /movies
const getAllMovies = async (req, res) => {
  try {
    const { genre, search } = req.query;
    let filter = {};

    if (genre) filter.genre = { $regex: genre, $options: 'i' };
    if (search) filter.title = { $regex: search, $options: 'i' };

    const movies = await Movie.find(filter).sort({ createdAt: -1 });
    res.json({ movies, total: movies.length });
  } catch (error) {
    console.error('Get movies error:', error.message);
    res.status(500).json({ error: 'Server error fetching movies' });
  }
};

// @desc   Get single movie
// @route  GET /movies/:id
const getMovieById = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    res.json({ movie });
  } catch (error) {
    console.error('Get movie error:', error.message);
    res.status(500).json({ error: 'Server error fetching movie' });
  }
};

// @desc   Update movie (admin only)
// @route  PUT /movies/:id
const updateMovie = async (req, res) => {
  try {
    const movie = await Movie.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true, runValidators: true }
    );

    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }

    res.json({ message: 'Movie updated successfully', movie });
  } catch (error) {
    console.error('Update movie error:', error.message);
    res.status(500).json({ error: 'Server error updating movie' });
  }
};

// @desc   Delete movie (admin only)
// @route  DELETE /movies/:id
const deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    res.json({ message: 'Movie deleted successfully' });
  } catch (error) {
    console.error('Delete movie error:', error.message);
    res.status(500).json({ error: 'Server error deleting movie' });
  }
};

module.exports = { createMovie, getAllMovies, getMovieById, updateMovie, deleteMovie };

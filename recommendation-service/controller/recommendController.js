const axios = require('axios');

const MOVIE_SERVICE_URL = process.env.MOVIE_SERVICE_URL || 'http://movie-service:3002';
const STREAMING_SERVICE_URL = process.env.STREAMING_SERVICE_URL || 'http://streaming-service:3003';

// @desc   Get recommendations for a user based on watch history
// @route  GET /recommend/:userId
const getRecommendations = async (req, res) => {
  try {
    const { userId } = req.params;

    // Step 1: Get user watch history
    let watchHistory = [];
    try {
      const historyRes = await axios.get(`${STREAMING_SERVICE_URL}/stream/history/${userId}`);
      watchHistory = historyRes.data.history || [];
    } catch (err) {
      console.warn('Could not fetch watch history:', err.message);
    }

    // Step 2: Determine preferred genres
    const genreCounts = {};
    watchHistory.forEach((item) => {
      if (item.genre) {
        genreCounts[item.genre] = (genreCounts[item.genre] || 0) + 1;
      }
    });

    // Get top genre
    let preferredGenre = null;
    if (Object.keys(genreCounts).length > 0) {
      preferredGenre = Object.entries(genreCounts).sort((a, b) => b[1] - a[1])[0][0];
    }

    // Step 3: Fetch movies by genre
    let recommendations = [];
    try {
      const queryParam = preferredGenre ? `?genre=${preferredGenre}` : '';
      const moviesRes = await axios.get(`${MOVIE_SERVICE_URL}/movies${queryParam}`);
      recommendations = moviesRes.data.movies || [];
    } catch (err) {
      console.warn('Could not fetch movies:', err.message);

      // Return simulated recommendations if movie service is down
      recommendations = [
        {
          _id: 'sim1',
          title: 'The Dark Knight',
          genre: 'Action',
          description: 'Batman fights the Joker.',
          thumbnail: 'https://via.placeholder.com/400x225?text=The+Dark+Knight',
          rating: 9.0
        },
        {
          _id: 'sim2',
          title: 'Inception',
          genre: 'Sci-Fi',
          description: 'Dreams within dreams.',
          thumbnail: 'https://via.placeholder.com/400x225?text=Inception',
          rating: 8.8
        }
      ];
    }

    // Limit to 10 recommendations
    recommendations = recommendations.slice(0, 10);

    res.json({
      userId,
      preferredGenre: preferredGenre || 'General',
      totalWatched: watchHistory.length,
      recommendations
    });
  } catch (error) {
    console.error('Recommendation error:', error.message);
    res.status(500).json({ error: 'Error generating recommendations' });
  }
};

module.exports = { getRecommendations };

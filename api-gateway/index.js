require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const axios = require('axios');
const { createProxyMiddleware } = require('http-proxy-middleware');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(morgan('dev'));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10000,
  message: { error: 'Too many requests, please try again later.' }
});
app.use(limiter);

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'API Gateway is running', timestamp: new Date().toISOString() });
});

// Serve static uploads
app.use('/api/uploads', express.static(path.join(__dirname, 'uploads')));

// Image Proxy (bypasses CORS & Referrer checks for external sites like IMDb)
app.get('/api/proxy-image', async (req, res) => {
  const imageUrl = req.query.url;
  if (!imageUrl) return res.status(400).json({ error: 'URL required' });

  try {
    const response = await axios({
      method: 'get',
      url: imageUrl,
      responseType: 'arraybuffer',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36',
        'Accept': 'image/webp,image/apng,image/*,*/*;q=0.8',
        'Referer': ''
      },
      timeout: 8000
    });

    const contentType = response.headers['content-type'] || 'image/jpeg';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 1 day
    
    res.send(response.data);
  } catch (error) {
    console.error('Image proxy error:', error.message);
    res.status(500).json({ error: 'Failed to proxy image' });
  }
});

// Proxy Routes
app.use('/api/users', createProxyMiddleware({
  target: process.env.USER_SERVICE_URL || 'http://user-service:3001',
  changeOrigin: true,
  pathRewrite: { '^/api/users': '' },
  on: {
    error: (err, req, res) => {
      console.error('User service proxy error:', err.message);
      res.status(503).json({ error: 'User service unavailable' });
    }
  }
}));

app.use('/api/movies', createProxyMiddleware({
  target: process.env.MOVIE_SERVICE_URL || 'http://movie-service:3002',
  changeOrigin: true,
  pathRewrite: { '^/api/movies': '' },
  on: {
    error: (err, req, res) => {
      console.error('Movie service proxy error:', err.message);
      res.status(503).json({ error: 'Movie service unavailable' });
    }
  }
}));

app.use('/api/stream', createProxyMiddleware({
  target: process.env.STREAMING_SERVICE_URL || 'http://streaming-service:3003',
  changeOrigin: true,
  pathRewrite: { '^/api/stream': '' },
  on: {
    error: (err, req, res) => {
      console.error('Streaming service proxy error:', err.message);
      res.status(503).json({ error: 'Streaming service unavailable' });
    }
  }
}));

app.use('/api/recommendations', createProxyMiddleware({
  target: process.env.RECOMMENDATION_SERVICE_URL || 'http://recommendation-service:3004',
  changeOrigin: true,
  pathRewrite: { '^/api/recommendations': '' },
  on: {
    error: (err, req, res) => {
      console.error('Recommendation service proxy error:', err.message);
      res.status(503).json({ error: 'Recommendation service unavailable' });
    }
  }
}));

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});

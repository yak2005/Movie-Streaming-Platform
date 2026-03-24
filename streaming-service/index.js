require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const streamRoutes = require('./routes/streamRoutes');

const app = express();
const PORT = process.env.PORT || 3003;

connectDB();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use('/stream', streamRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'Streaming Service is running', timestamp: new Date().toISOString() });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`Streaming Service running on port ${PORT}`);
});

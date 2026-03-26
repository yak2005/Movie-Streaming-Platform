const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  genre: {
    type: String,
    required: [true, 'Genre is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  videoUrl: {
    type: String,
    required: [true, 'Video URL is required']
  },
  thumbnail: {
    type: String,
    default: 'https://via.placeholder.com/400x225?text=Movie+Thumbnail'
  },
  requiresSubscription: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: String,
    required: true
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 10
  },
  year: {
    type: Number,
    default: new Date().getFullYear()
  },
  duration: {
    type: String,
    default: '2h 0m'
  }
}, { timestamps: true });

module.exports = mongoose.model('Movie', movieSchema);

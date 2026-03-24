const express = require('express');
const router = express.Router();
const { streamMovie, getWatchHistory, getAudioTracks, extractAudio } = require('../controller/streamController');

router.get('/history/:userId', getWatchHistory);
router.get('/tracks/:filename', getAudioTracks);
router.post('/extract-audio', extractAudio);
router.get('/:movieId', streamMovie);

module.exports = router;

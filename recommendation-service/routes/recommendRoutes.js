const express = require('express');
const router = express.Router();
const { getRecommendations } = require('../controller/recommendController');

router.get('/:userId', getRecommendations);

module.exports = router;

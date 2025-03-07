const express = require('express');
const router = express.Router();
const { isAuthenticatedUser } = require('../middleware/auth');
const { getRecommendations } = require('../controllers/recommendation');

router.route('/recommendations').get(isAuthenticatedUser, getRecommendations);

module.exports = router;

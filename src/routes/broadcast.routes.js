const express = require('express');
const router = express.Router();
const { getLiveContent } = require('../controllers/broadcast.controller');

// Public route - no auth needed
router.get('/live/:teacherId', getLiveContent);

module.exports = router;
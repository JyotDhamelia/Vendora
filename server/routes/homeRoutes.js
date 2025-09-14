const express = require('express');
const router = express.Router();
const { getHomeData } = require('../controllers/homeController');
const { sendContactEmail } = require('../controllers/contactController');

router.get('/', getHomeData);

// Contact form email
router.post('/api/contact', sendContactEmail);

module.exports = router; 
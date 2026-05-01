// src/routes/webhook.js
const express = require('express');
const router = express.Router();
const { verifyWebhook, receiveMessage } = require('../controllers/webhookController');

// Vérification Meta (GET)
router.get('/whatsapp', verifyWebhook);

// Réception messages (POST)
router.post('/whatsapp', receiveMessage);

module.exports = router;
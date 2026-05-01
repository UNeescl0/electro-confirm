const express = require('express');
const router = express.Router();
const { createPublicCommande } = require('../controllers/publicCommandeController');

router.post('/commande', createPublicCommande);

module.exports = router;
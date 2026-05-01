const express = require('express');
const router = express.Router();
const { auth, requireRole } = require('../middleware/auth');
const { createClientCommande } = require('../controllers/clientCommandeController');

router.post('/commandes', auth, requireRole('client'), createClientCommande);

module.exports = router;
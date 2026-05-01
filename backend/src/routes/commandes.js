// src/routes/commandes.js
const express = require('express');
const router = express.Router();
const {
    getAllCommandes,
    getCommandeById,
    createCommande,
    updateStatut,
    deleteCommande
} = require('../controllers/commandesController');

router.get('/', getAllCommandes);
router.get('/:id', getCommandeById);
router.post('/', createCommande);
router.patch('/:id/statut', updateStatut);
router.delete('/:id', deleteCommande);

module.exports = router;
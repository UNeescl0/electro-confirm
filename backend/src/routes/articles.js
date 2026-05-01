const express = require('express');
const router = express.Router();
const { auth, requireRole } = require('../middleware/auth');
const {
    getAllArticles,
    getArticleById,
    createArticle,
    updateArticle,
    deleteArticle
} = require('../controllers/articlesController');

// Public read access
router.get('/', getAllArticles);
router.get('/:id', getArticleById);

// Admin-only write access
router.post('/', auth, requireRole('admin'), createArticle);
router.put('/:id', auth, requireRole('admin'), updateArticle);
router.delete('/:id', auth, requireRole('admin'), deleteArticle);

module.exports = router;


const { pool } = require('../config/database');

// ─── Récupérer tous les articles ──────────────────────────
const getAllArticles = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT * FROM articles ORDER BY categorie, nom'
        );

        res.json({
            success: true,
            data: rows,
            total: rows.length
        });
    } catch (error) {
        console.error('Erreur getAllArticles:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

// ─── Récupérer un article par ID ──────────────────────────
const getArticleById = async (req, res) => {
    try {
        const { id } = req.params;

        const [articles] = await pool.execute(
            'SELECT * FROM articles WHERE id = ?',
            [id]
        );

        if (articles.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Article non trouvé'
            });
        }

        res.json({
            success: true,
            data: articles[0]
        });
    } catch (error) {
        console.error('Erreur getArticleById:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

// ─── Créer un article ─────────────────────────────────────
const createArticle = async (req, res) => {
    try {
        const { nom, categorie, prix_unitaire, description, stock } = req.body;

        if (!nom || !prix_unitaire) {
            return res.status(400).json({
                success: false,
                message: 'Nom et prix unitaire sont obligatoires'
            });
        }

        const [result] = await pool.execute(
            'INSERT INTO articles (nom, categorie, prix_unitaire, description, stock) VALUES (?, ?, ?, ?, ?)',
            [nom, categorie || 'Autres', prix_unitaire, description || null, stock || 0]
        );

        const [newArticle] = await pool.execute(
            'SELECT * FROM articles WHERE id = ?',
            [result.insertId]
        );

        res.status(201).json({
            success: true,
            message: 'Article créé avec succès',
            data: newArticle[0]
        });
    } catch (error) {
        console.error('Erreur createArticle:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

// ─── Mettre à jour un article ─────────────────────────────
const updateArticle = async (req, res) => {
    try {
        const { id } = req.params;
        const { nom, categorie, prix_unitaire, description, stock } = req.body;

        const [result] = await pool.execute(
            `UPDATE articles 
             SET nom = COALESCE(?, nom),
                 categorie = COALESCE(?, categorie),
                 prix_unitaire = COALESCE(?, prix_unitaire),
                 description = COALESCE(?, description),
                 stock = COALESCE(?, stock)
             WHERE id = ?`,
            [nom, categorie, prix_unitaire, description, stock, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Article non trouvé'
            });
        }

        const [updated] = await pool.execute(
            'SELECT * FROM articles WHERE id = ?',
            [id]
        );

        res.json({
            success: true,
            message: 'Article mis à jour',
            data: updated[0]
        });
    } catch (error) {
        console.error('Erreur updateArticle:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

// ─── Supprimer un article ─────────────────────────────────
const deleteArticle = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.execute(
            'DELETE FROM articles WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Article non trouvé'
            });
        }

        res.json({
            success: true,
            message: 'Article supprimé'
        });
    } catch (error) {
        console.error('Erreur deleteArticle:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

module.exports = {
    getAllArticles,
    getArticleById,
    createArticle,
    updateArticle,
    deleteArticle
};


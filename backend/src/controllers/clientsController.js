// src/controllers/clientsController.js
const { pool } = require('../config/database');

// ─── Récupérer tous les clients ───────────────────────────
const getAllClients = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            `SELECT 
                c.*,
                COUNT(cmd.id) as total_commandes,
                SUM(CASE WHEN cmd.statut = 'Confirmée' THEN 1 ELSE 0 END) as commandes_confirmees
             FROM clients c
             LEFT JOIN commandes cmd ON c.id = cmd.client_id
             GROUP BY c.id
             ORDER BY c.created_at DESC`
        );

        res.json({
            success: true,
            data: rows,
            total: rows.length
        });
    } catch (error) {
        console.error('Erreur getAllClients:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// ─── Récupérer un client par ID ───────────────────────────
const getClientById = async (req, res) => {
    try {
        const { id } = req.params;

        const [clients] = await pool.execute(
            'SELECT * FROM clients WHERE id = ?',
            [id]
        );

        if (clients.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Client non trouvé'
            });
        }

        // Récupérer aussi les commandes du client
        const [commandes] = await pool.execute(
            'SELECT * FROM commandes WHERE client_id = ? ORDER BY date_commande DESC',
            [id]
        );

        res.json({
            success: true,
            data: {
                client: clients[0],
                commandes: commandes
            }
        });
    } catch (error) {
        console.error('Erreur getClientById:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

// ─── Créer un client ──────────────────────────────────────
const createClient = async (req, res) => {
    try {
        const { nom, telephone, email, adresse } = req.body;

        // Validation basique
        if (!nom || !telephone) {
            return res.status(400).json({
                success: false,
                message: 'Nom et téléphone sont obligatoires'
            });
        }

        // Vérifier si le téléphone existe déjà
        const [existing] = await pool.execute(
            'SELECT id FROM clients WHERE telephone = ?',
            [telephone]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Ce numéro de téléphone existe déjà'
            });
        }

        const [result] = await pool.execute(
            'INSERT INTO clients (nom, telephone, email, adresse) VALUES (?, ?, ?, ?)',
            [nom, telephone, email || null, adresse || null]
        );

        const [newClient] = await pool.execute(
            'SELECT * FROM clients WHERE id = ?',
            [result.insertId]
        );

        res.status(201).json({
            success: true,
            message: 'Client créé avec succès',
            data: newClient[0]
        });
    } catch (error) {
        console.error('Erreur createClient:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

// ─── Mettre à jour un client ──────────────────────────────
const updateClient = async (req, res) => {
    try {
        const { id } = req.params;
        const { nom, telephone, email, adresse } = req.body;

        const [result] = await pool.execute(
            `UPDATE clients 
             SET nom = COALESCE(?, nom),
                 telephone = COALESCE(?, telephone),
                 email = COALESCE(?, email),
                 adresse = COALESCE(?, adresse)
             WHERE id = ?`,
            [nom, telephone, email, adresse, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Client non trouvé'
            });
        }

        const [updated] = await pool.execute(
            'SELECT * FROM clients WHERE id = ?',
            [id]
        );

        res.json({
            success: true,
            message: 'Client mis à jour',
            data: updated[0]
        });
    } catch (error) {
        console.error('Erreur updateClient:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

module.exports = {
    getAllClients,
    getClientById,
    createClient,
    updateClient
};
// src/controllers/commandesController.js
const { pool } = require('../config/database');
const axios = require('axios');

// ─── Générer une référence unique ────────────────────────
function generateReference() {
    const date = new Date();
    const year = date.getFullYear();
    const random = Math.floor(Math.random() * 9000) + 1000;
    return `CMD-${year}-${random}`;
}

// ─── Récupérer toutes les commandes ──────────────────────
const getAllCommandes = async (req, res) => {
    try {
        const statut = typeof req.query.statut === 'string' ? req.query.statut : '';
        const categorie = typeof req.query.categorie === 'string' ? req.query.categorie : '';

        const page = Math.max(parseInt(req.query.page || '1', 10), 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit || '10', 10), 1), 100);
        const offset = (page - 1) * limit;

        let whereClause = 'WHERE 1=1';
        const params = [];

        if (statut) {
            whereClause += ' AND cmd.statut = ?';
            params.push(statut);
        }

        if (categorie) {
            whereClause += ' AND cmd.categorie = ?';
            params.push(categorie);
        }

        const dataQuery = `
            SELECT 
                cmd.*,
                cl.nom as client_nom,
                cl.telephone as client_telephone,
                cl.email as client_email
            FROM commandes cmd
            JOIN clients cl ON cmd.client_id = cl.id
            ${whereClause}
            ORDER BY cmd.date_commande DESC
            LIMIT ${limit} OFFSET ${offset}
        `;

        const [rows] = await pool.query(dataQuery, params);

        const countQuery = `
            SELECT COUNT(*) as total
            FROM commandes cmd
            ${whereClause}
        `;

        const [countResult] = await pool.query(countQuery, params);
        const total = countResult[0].total;

        const [stats] = await pool.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN statut = 'En attente' THEN 1 ELSE 0 END) as en_attente,
                SUM(CASE WHEN statut = 'Confirmée' THEN 1 ELSE 0 END) as confirmees,
                SUM(CASE WHEN statut = 'Annulée' THEN 1 ELSE 0 END) as annulees,
                SUM(CASE WHEN statut = 'Sans réponse' THEN 1 ELSE 0 END) as sans_reponse,
                SUM(CASE WHEN statut = 'Erreur envoi' THEN 1 ELSE 0 END) as erreurs_envoi,
                SUM(montant) as chiffre_affaires,
                SUM(CASE WHEN statut = 'Confirmée' THEN montant ELSE 0 END) as ca_confirme
            FROM commandes
        `);

        res.json({
            success: true,
            data: rows,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            },
            stats: stats[0]
        });
    } catch (error) {
        console.error('Erreur getAllCommandes:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// ─── Récupérer une commande par ID ────────────────────────
const getCommandeById = async (req, res) => {
    try {
        const { id } = req.params;

        const [commandes] = await pool.execute(
            `SELECT 
                cmd.*, 
                cl.nom as client_nom, 
                cl.telephone as client_telephone,
                cl.email as client_email
             FROM commandes cmd
             JOIN clients cl ON cmd.client_id = cl.id
             WHERE cmd.id = ?`,
            [id]
        );

        if (commandes.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Commande non trouvée'
            });
        }

        const [messages] = await pool.execute(
            'SELECT * FROM messages_whatsapp WHERE commande_id = ? ORDER BY date_envoi',
            [id]
        );

        const [reponses] = await pool.execute(
            'SELECT * FROM reponses_clients WHERE commande_id = ? ORDER BY date_reponse',
            [id]
        );

        res.json({
            success: true,
            data: {
                commande: commandes[0],
                messages,
                reponses
            }
        });
    } catch (error) {
        console.error('Erreur getCommandeById:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// ─── Créer une commande ───────────────────────────────────
const createCommande = async (req, res) => {
    try {
        const {
            client_id,
            produit,
            categorie,
            quantite,
            montant,
            notes
        } = req.body;

        if (!client_id || !produit || !montant) {
            return res.status(400).json({
                success: false,
                message: 'client_id, produit et montant sont obligatoires'
            });
        }

        // Vérifier que le client existe
        const [client] = await pool.execute(
            'SELECT * FROM clients WHERE id = ?',
            [client_id]
        );

        if (client.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Client non trouvé'
            });
        }

        const reference = generateReference();

        const [result] = await pool.execute(
            `INSERT INTO commandes 
             (client_id, reference_commande, produit, categorie, quantite, montant, notes)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                client_id,
                reference,
                produit,
                categorie || 'Autres',
                quantite || 1,
                montant,
                notes || null
            ]
        );

        const [newCommande] = await pool.execute(
            `SELECT 
                cmd.*, 
                cl.nom as client_nom, 
                cl.telephone as client_telephone,
                cl.email as client_email
             FROM commandes cmd
             JOIN clients cl ON cmd.client_id = cl.id
             WHERE cmd.id = ?`,
            [result.insertId]
        );

        // Notifier n8n pour envoyer le WhatsApp
        try {
            if (process.env.N8N_WEBHOOK_URL) {
                await axios.post(
                    `${process.env.N8N_WEBHOOK_URL}/nouvelle-commande`,
                    {
                        commande_id: result.insertId,
                        reference: reference,
                        client_nom: client[0].nom,
                        client_telephone: client[0].telephone,
                        produit: produit,
                        quantite: quantite || 1,
                        montant: montant
                    },
                    {
                        timeout: 10000,
                        headers: {
                            'Content-Type': 'application/json'
                        }
                    }
                );
                console.log('✅ n8n notifié pour la commande:', reference);
            } else {
                console.log('⚠️ N8N_WEBHOOK_URL non configuré');
            }
        } catch (n8nError) {
            console.log('⚠️ n8n non disponible (normal en développement)');
            console.error('Détail n8n:', n8nError.message);
        }

        await pool.execute(
            'INSERT INTO logs_systeme (commande_id, action, details) VALUES (?, ?, ?)',
            [result.insertId, 'COMMANDE_CRÉÉE', `Référence: ${reference}`]
        );

        res.status(201).json({
            success: true,
            message: `Commande ${reference} créée avec succès`,
            data: newCommande[0]
        });
    } catch (error) {
        console.error('Erreur createCommande:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// ─── Mettre à jour le statut ──────────────────────────────
const updateStatut = async (req, res) => {
    try {
        const { id } = req.params;
        const { statut } = req.body;

        const statutsValides = [
            'En attente',
            'Confirmée',
            'Annulée',
            'Sans réponse',
            'Erreur envoi'
        ];

        if (!statutsValides.includes(statut)) {
            return res.status(400).json({
                success: false,
                message: 'Statut invalide',
                statutsValides
            });
        }

        const dateConfirmation = statut === 'Confirmée'
            ? new Date()
            : null;

        const [result] = await pool.execute(
            `UPDATE commandes 
             SET statut = ?, date_confirmation = ?
             WHERE id = ?`,
            [statut, dateConfirmation, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Commande non trouvée'
            });
        }

        await pool.execute(
            'INSERT INTO logs_systeme (commande_id, action, details) VALUES (?, ?, ?)',
            [id, 'STATUT_MODIFIÉ', `Nouveau statut: ${statut}`]
        );

        res.json({
            success: true,
            message: `Statut mis à jour: ${statut}`,
            data: {
                id,
                statut,
                date_confirmation: dateConfirmation
            }
        });
    } catch (error) {
        console.error('Erreur updateStatut:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

// ─── Supprimer une commande ───────────────────────────────
const deleteCommande = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.execute(
            'DELETE FROM commandes WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Commande non trouvée'
            });
        }

        res.json({
            success: true,
            message: 'Commande supprimée'
        });
    } catch (error) {
        console.error('Erreur deleteCommande:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

module.exports = {
    getAllCommandes,
    getCommandeById,
    createCommande,
    updateStatut,
    deleteCommande
};
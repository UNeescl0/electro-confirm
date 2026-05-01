const { pool } = require('../config/database');
const axios = require('axios');

// 🔍 LOG TEMPORAIRE - DIAGNOSTIC
console.log('🔗 N8N URL:', process.env.N8N_ORDER_WEBHOOK_URL);

function generateReference() {
    const date = new Date();
    const year = date.getFullYear();
    const random = Math.floor(Math.random() * 9000) + 1000;
    return `CMD-${year}-${random}`;
}

const createClientCommande = async (req, res) => {
    try {
        const { produit, categorie, quantite, montant, notes } = req.body;

        if (!req.user?.client_id) {
            return res.status(400).json({
                success: false,
                message: 'Aucun client lié à cet utilisateur'
            });
        }

        if (!produit || !montant) {
            return res.status(400).json({
                success: false,
                message: 'produit et montant sont obligatoires'
            });
        }

        const [clients] = await pool.execute(
            'SELECT * FROM clients WHERE id = ? LIMIT 1',
            [req.user.client_id]
        );

        if (clients.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Client introuvable'
            });
        }

        const client = clients[0];
        const reference = generateReference();

        // 🔍 LOG TEMPORAIRE - voir les données client
        console.log('📦 Client trouvé:', {
            id: client.id,
            nom: client.nom,
            telephone: client.telephone
        });

        const [result] = await pool.execute(
            `INSERT INTO commandes
             (client_id, reference_commande, produit, categorie, quantite, montant, statut, notes)
             VALUES (?, ?, ?, ?, ?, ?, 'En attente', ?)`,
            [
                client.id,
                reference,
                produit,
                categorie || 'Autres',
                quantite || 1,
                montant,
                notes || null
            ]
        );

        // 🔍 LOG TEMPORAIRE - voir si n8n est appelé
        console.log('🚀 Appel n8n vers:', process.env.N8N_ORDER_WEBHOOK_URL);

        if (process.env.N8N_ORDER_WEBHOOK_URL) {
            try {
                const payload = {
                    commande_id: result.insertId,
                    reference,
                    client_nom: client.nom,
                    client_telephone: client.telephone,
                    produit,
                    quantite: quantite || 1,
                    montant
                };

                // 🔍 LOG TEMPORAIRE - voir le payload envoyé
                console.log('📤 Payload envoyé à n8n:', payload);

                await axios.post(
                    process.env.N8N_ORDER_WEBHOOK_URL,
                    payload,
                    {
                        headers: { 'Content-Type': 'application/json' },
                        timeout: 10000
                    }
                );

                // 🔍 LOG TEMPORAIRE - succès
                console.log('✅ n8n appelé avec succès !');

            } catch (error) {
                // 🔍 LOG TEMPORAIRE - erreur détaillée
                console.error('❌ Erreur appel n8n:', error.message);
                console.error('❌ Détail:', error.response?.data || 'pas de réponse');
            }
        } else {
            // 🔍 LOG TEMPORAIRE - URL manquante
            console.warn('⚠️ N8N_ORDER_WEBHOOK_URL est undefined ! Vérifier le .env');
        }

        res.status(201).json({
            success: true,
            message: 'Commande créée',
            data: {
                commande_id: result.insertId,
                reference_commande: reference,
                statut: 'En attente'
            }
        });

    } catch (error) {
        console.error('Erreur createClientCommande:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

module.exports = { createClientCommande };
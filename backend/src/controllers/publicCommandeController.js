const { pool } = require('../config/database');
const axios = require('axios');

function generateReference() {
    const date = new Date();
    const year = date.getFullYear();
    const random = Math.floor(Math.random() * 9000) + 1000;
    return `CMD-${year}-${random}`;
}

const createPublicCommande = async (req, res) => {
    try {
        console.log('📥 Headers reçus:', req.headers);
        console.log('📦 Body reçu /api/public/commande:', req.body);

        const body = req.body || {};

        const {
            nom,
            telephone,
            email,
            adresse,
            produit,
            categorie,
            quantite,
            montant,
            notes
        } = body;

        const categoriesMap = {
            'cables': 'Câbles',
            'câbles': 'Câbles',
            'disjoncteurs': 'Disjoncteurs',
            'prises': 'Prises',
            'interrupteurs': 'Interrupteurs',
            'tableaux electriques': 'Tableaux électriques',
            'tableaux électriques': 'Tableaux électriques',
            'eclairage': 'Éclairage',
            'éclairage': 'Éclairage',
            'onduleurs': 'Onduleurs',
            'batteries': 'Batteries',
            'autres': 'Autres'
        };

        const categorieNormalisee = String(categorie || '')
            .trim()
            .toLowerCase();

        const categorieFinale = categoriesMap[categorieNormalisee] || 'Autres';

        if (!nom || !telephone || !produit || !montant) {
            return res.status(400).json({
                success: false,
                message: 'nom, telephone, produit et montant sont obligatoires',
                debugBody: body
            });
        }

        let clientId;

        const [existingClients] = await pool.execute(
            'SELECT id FROM clients WHERE telephone = ? LIMIT 1',
            [telephone]
        );

        if (existingClients.length > 0) {
            clientId = existingClients[0].id;

            await pool.execute(
                `UPDATE clients
                 SET nom = ?, email = ?, adresse = ?
                 WHERE id = ?`,
                [nom, email || null, adresse || null, clientId]
            );
        } else {
            const [clientResult] = await pool.execute(
                `INSERT INTO clients (nom, telephone, email, adresse)
                 VALUES (?, ?, ?, ?)`,
                [nom, telephone, email || null, adresse || null]
            );

            clientId = clientResult.insertId;
        }

        const reference = generateReference();

        const [commandeResult] = await pool.execute(
            `INSERT INTO commandes
             (client_id, reference_commande, produit, categorie, quantite, montant, statut, notes)
             VALUES (?, ?, ?, ?, ?, ?, 'En attente', ?)`,
            [
                clientId,
                reference,
                produit,
                categorieFinale,
                quantite || 1,
                montant,
                notes || null
            ]
        );

        const commandeId = commandeResult.insertId;

        try {
            if (process.env.N8N_ORDER_WEBHOOK_URL) {
                await axios.post(
                    process.env.N8N_ORDER_WEBHOOK_URL,
                    {
                        commande_id: commandeId,
                        reference,
                        client_nom: nom,
                        client_telephone: telephone,
                        produit,
                        quantite: quantite || 1,
                        montant
                    },
                    {
                        timeout: 10000,
                        headers: {
                            'Content-Type': 'application/json'
                        }
                    }
                );

                console.log('✅ n8n déclenché pour envoi WhatsApp:', reference);
            } else {
                console.log('⚠️ N8N_ORDER_WEBHOOK_URL non configuré');
            }
        } catch (n8nError) {
            console.error('⚠️ Erreur appel n8n:', n8nError.message);
        }

        res.status(201).json({
            success: true,
            message: 'Commande créée avec succès',
            data: {
                commande_id: commandeId,
                reference_commande: reference,
                statut: 'En attente'
            }
        });

    } catch (error) {
        console.error('Erreur createPublicCommande:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur',
            error: error.message
        });
    }
};

module.exports = {
    createPublicCommande
};
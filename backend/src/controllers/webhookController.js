// src/controllers/webhookController.js
const { pool } = require('../config/database');

// ─── Vérification du webhook (Meta l'exige) ───────────────
const verifyWebhook = (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    console.log('🔍 Vérification webhook WhatsApp...');

    if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
        console.log('✅ Webhook WhatsApp vérifié');
        res.status(200).send(challenge);
    } else {
        console.log('❌ Token invalide');
        res.status(403).json({ error: 'Token invalide' });
    }
};

// ─── Réception des messages WhatsApp ─────────────────────
const receiveMessage = async (req, res) => {
    try {
        // Répondre immédiatement à Meta (obligatoire)
        res.status(200).json({ received: true });

        const body = req.body;

        if (body.object !== 'whatsapp_business_account') {
            return;
        }

        const entry = body.entry?.[0];
        const changes = entry?.changes?.[0];
        const value = changes?.value;

        // Vérifier si c'est bien un message
        if (!value?.messages?.[0]) {
            console.log('📬 Notification non-message reçue (delivery, read, etc.)');
            return;
        }

        const message = value.messages[0];
        const telephone = message.from; // Numéro qui envoie
        const contenu = message.text?.body || '';
        const messageId = message.id;

        console.log(`📱 Message reçu de ${telephone}: "${contenu}"`);

        // Chercher la commande "En attente" pour ce téléphone
        const [commandes] = await pool.execute(
            `SELECT cmd.id, cmd.reference_commande
             FROM commandes cmd
             JOIN clients cl ON cmd.client_id = cl.id
             WHERE cl.telephone = ? 
             AND cmd.statut = 'En attente'
             ORDER BY cmd.date_commande DESC
             LIMIT 1`,
            [telephone]
        );

        if (commandes.length === 0) {
            console.log('⚠️ Aucune commande en attente pour ce numéro:', telephone);
            return;
        }

        const commande = commandes[0];
        const messageNormalise = contenu.trim().toLowerCase();

        // Interpréter la réponse
        let interpretation = 'incompris';
        let nouveauStatut = null;

        if (['1', 'oui', 'confirmer', 'confirme', 'ok', 'yes'].includes(messageNormalise)) {
            interpretation = 'confirmer';
            nouveauStatut = 'Confirmée';
        } else if (['2', 'non', 'annuler', 'annule', 'no', 'cancel'].includes(messageNormalise)) {
            interpretation = 'annuler';
            nouveauStatut = 'Annulée';
        }

        // Enregistrer la réponse
        await pool.execute(
            `INSERT INTO reponses_clients 
             (commande_id, contenu_reponse, interpretation)
             VALUES (?, ?, ?)`,
            [commande.id, contenu, interpretation]
        );

        // Mettre à jour la commande si réponse valide
        if (nouveauStatut) {
            await pool.execute(
                `UPDATE commandes 
                 SET statut = ?, date_confirmation = NOW()
                 WHERE id = ?`,
                [nouveauStatut, commande.id]
            );

            // Log
            await pool.execute(
                'INSERT INTO logs_systeme (commande_id, action, details) VALUES (?, ?, ?)',
                [
                    commande.id,
                    'RÉPONSE_REÇUE',
                    `Réponse: "${contenu}" → ${nouveauStatut}`
                ]
            );

            console.log(`✅ Commande ${commande.reference_commande} → ${nouveauStatut}`);
        } else {
            console.log(`❓ Réponse incomprise: "${contenu}"`);
        }

    } catch (error) {
        console.error('Erreur receiveMessage:', error);
    }
};

module.exports = { verifyWebhook, receiveMessage };
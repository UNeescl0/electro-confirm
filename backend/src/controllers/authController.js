const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email et mot de passe requis'
            });
        }

        const [users] = await pool.execute(
            'SELECT * FROM users WHERE email = ? AND actif = TRUE LIMIT 1',
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Identifiants invalides'
            });
        }

        const user = users[0];
        const ok = await bcrypt.compare(password, user.password_hash);

        if (!ok) {
            return res.status(401).json({
                success: false,
                message: 'Identifiants invalides'
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role,
                email: user.email,
                client_id: user.client_id || null,
                nom: user.nom
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            success: true,
            message: 'Connexion réussie',
            token,
            user: {
                id: user.id,
                nom: user.nom,
                email: user.email,
                role: user.role,
                client_id: user.client_id
            }
        });
    } catch (error) {
        console.error('Erreur login:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

const register = async (req, res) => {
    try {
        const { nom, email, telephone, password } = req.body;

        if (!nom || !email || !telephone || !password) {
            return res.status(400).json({
                success: false,
                message: 'Nom, email, téléphone et mot de passe requis'
            });
        }

        const [existing] = await pool.execute(
            'SELECT id FROM users WHERE email = ? LIMIT 1',
            [email]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Cet email est déjà utilisé'
            });
        }

        // Créer d'abord le client dans la table clients
        const [clientResult] = await pool.execute(
            'INSERT INTO clients (nom, telephone, email) VALUES (?, ?, ?)',
            [nom, telephone, email]
        );

        const client_id = clientResult.insertId;
        const password_hash = await bcrypt.hash(password, 10);

        const [result] = await pool.execute(
            'INSERT INTO users (nom, email, password_hash, role, actif, client_id) VALUES (?, ?, ?, ?, ?, ?)',
            [nom, email, password_hash, 'client', true, client_id]
        );

        const token = jwt.sign(
            {
                id: result.insertId,
                role: 'client',
                email: email,
                client_id: client_id,
                nom: nom
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.status(201).json({
            success: true,
            message: 'Compte créé avec succès',
            token,
            user: {
                id: result.insertId,
                nom,
                email,
                role: 'client',
                client_id: client_id
            }
        });
    } catch (error) {
        console.error('Erreur register:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur'
        });
    }
};

const me = async (req, res) => {
    res.json({
        success: true,
        user: req.user
    });
};

module.exports = { login, register, me };

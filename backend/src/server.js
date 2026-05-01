require('dotenv').config();
const authRoutes = require('./routes/auth');
const clientRoutes = require('./routes/client');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const { testConnection } = require('./config/database');

const clientsRoutes = require('./routes/clients');
const commandesRoutes = require('./routes/commandes');
const webhookRoutes = require('./routes/webhook');
const publicRoutes = require('./routes/public');
const articlesRoutes = require('./routes/articles');

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(helmet());
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:5173'],
    credentials: true
}));
app.use(morgan('dev'));

// ⚠️ CES DEUX LIGNES DOIVENT ÊTRE ICI
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req, res) => {
    res.json({
        message: '⚡ Electro-Confirm API',
        version: '1.0.0',
        status: 'running'
    });
});

app.get('/health', async (req, res) => {
    const dbOk = await testConnection();
    res.json({
        status: dbOk ? 'healthy' : 'unhealthy',
        database: dbOk ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString()
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/client', clientRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/clients', clientsRoutes);
app.use('/api/commandes', commandesRoutes);
app.use('/api/articles', articlesRoutes);
app.use('/webhook', webhookRoutes);

app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route non trouvée: ${req.method} ${req.originalUrl}`
    });
});

app.use((err, req, res, next) => {
    console.error('Erreur globale:', err);
    res.status(500).json({
        success: false,
        message: 'Erreur interne du serveur'
    });
});

async function startServer() {
    await testConnection();

    app.listen(PORT, '0.0.0.0', () => {
        console.log('');
        console.log('⚡ ================================== ⚡');
        console.log(`   ELECTRO-CONFIRM API`);
        console.log(`   http://localhost:${PORT}`);
        console.log('⚡ ================================== ⚡');
        console.log('');
    });
}

startServer();
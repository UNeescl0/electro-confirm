import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Mail, Lock, User, ArrowLeft, ArrowRight, Sparkles, Phone } from 'lucide-react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
    const [nom, setNom] = useState('');
    const [email, setEmail] = useState('');
    const [telephone, setTelephone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Les mots de passe ne correspondent pas');
            return;
        }

        if (password.length < 6) {
            setError('Le mot de passe doit contenir au moins 6 caractères');
            return;
        }

        setLoading(true);

        try {
            const res = await API.post('/auth/register', { nom, email, telephone, password });
            const { token, user } = res.data;

            login(token, user);
            navigate('/espace-client');
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de l\'inscription');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Background glow */}
            <div style={{
                position: 'absolute',
                top: '15%',
                left: '50%',
                transform: 'translateX(-50%)',
                width: 600,
                height: 600,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(0,255,136,0.06) 0%, transparent 70%)',
                pointerEvents: 'none',
                zIndex: 0
            }} />

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                style={{
                    width: '100%',
                    maxWidth: 440,
                    position: 'relative',
                    zIndex: 1
                }}
            >
                {/* Card */}
                <div style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-dim)',
                    borderRadius: 16,
                    padding: '40px 32px',
                    position: 'relative',
                    overflow: 'hidden',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.4)'
                }}>
                    {/* Top gradient line */}
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 3,
                        background: 'var(--gradient-green)',
                        boxShadow: 'var(--shadow-green)'
                    }} />

                    {/* Logo */}
                    <div style={{ textAlign: 'center', marginBottom: 32 }}>
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                            style={{
                                width: 64,
                                height: 64,
                                borderRadius: 16,
                                background: 'var(--gradient-green)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginBottom: 16,
                                boxShadow: 'var(--shadow-green)'
                            }}
                        >
                            <Sparkles size={32} color="#000" />
                        </motion.div>
                        <h1 style={{
                            fontFamily: 'Orbitron, monospace',
                            fontSize: '1.4rem',
                            fontWeight: 700,
                            color: 'var(--neon-green)',
                            margin: '0 0 4px',
                            textShadow: '0 0 20px rgba(0,255,136,0.3)',
                            letterSpacing: '0.08em'
                        }}>
                            ELECTRO CONFIRM
                        </h1>
                        <p style={{
                            fontFamily: 'Rajdhani, sans-serif',
                            fontSize: '0.85rem',
                            color: 'var(--text-secondary)',
                            letterSpacing: '0.15em',
                            textTransform: 'uppercase',
                            margin: 0
                        }}>
                            Créer un compte
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <User size={14} color="var(--text-secondary)" />
                                Nom complet
                            </label>
                            <input
                                className="input"
                                type="text"
                                placeholder="Jean Dupont"
                                value={nom}
                                onChange={(e) => setNom(e.target.value)}
                                required
                            />
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.35 }}
                        >
                            <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <Mail size={14} color="var(--text-secondary)" />
                                Email
                            </label>
                            <input
                                className="input"
                                type="email"
                                placeholder="votre@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.38 }}
                        >
                            <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <Phone size={14} color="var(--text-secondary)" />
                                Téléphone
                            </label>
                            <input
                                className="input"
                                type="tel"
                                placeholder="06 12 34 56 78"
                                value={telephone}
                                onChange={(e) => setTelephone(e.target.value)}
                                required
                            />
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 }}
                        >
                            <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <Lock size={14} color="var(--text-secondary)" />
                                Mot de passe
                            </label>
                            <input
                                className="input"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.45 }}
                        >
                            <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <Lock size={14} color="var(--text-secondary)" />
                                Confirmer le mot de passe
                            </label>
                            <input
                                className="input"
                                type="password"
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                        </motion.div>

                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                style={{
                                    background: 'rgba(255,45,45,0.1)',
                                    border: '1px solid rgba(255,45,45,0.3)',
                                    borderRadius: 8,
                                    padding: '10px 14px',
                                    color: 'var(--danger-red)',
                                    fontSize: '0.85rem',
                                    fontFamily: 'Rajdhani, sans-serif',
                                    fontWeight: 600
                                }}
                            >
                                {error}
                            </motion.div>
                        )}

                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                        >
                            <button
                                className="btn btn-primary"
                                type="submit"
                                disabled={loading}
                                style={{
                                    width: '100%',
                                    justifyContent: 'center',
                                    padding: '12px',
                                    fontSize: '1rem',
                                    background: 'var(--gradient-green)',
                                    boxShadow: 'var(--shadow-green)',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}
                            >
                                {loading ? (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <Zap size={18} style={{ animation: 'spin 1s linear infinite' }} />
                                        CRÉATION...
                                    </span>
                                ) : (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        CRÉER MON COMPTE
                                        <ArrowRight size={18} />
                                    </span>
                                )}
                            </button>
                        </motion.div>
                    </form>

                    {/* Divider */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        margin: '24px 0'
                    }}>
                        <div style={{ flex: 1, height: 1, background: 'var(--border-dim)' }} />
                        <span style={{
                            fontFamily: 'Rajdhani, sans-serif',
                            fontSize: '0.75rem',
                            color: 'var(--text-muted)',
                            letterSpacing: '0.1em'
                        }}>
                            OU
                        </span>
                        <div style={{ flex: 1, height: 1, background: 'var(--border-dim)' }} />
                    </div>

                    {/* Login link */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6 }}
                        style={{ textAlign: 'center' }}
                    >
                        <Link
                            to="/login"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 8,
                                textDecoration: 'none',
                                fontFamily: 'Rajdhani, sans-serif',
                                fontWeight: 600,
                                fontSize: '0.9rem',
                                color: 'var(--neon-green)',
                                transition: 'var(--transition)'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--electric-blue)'}
                            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--neon-green)'}
                        >
                            <ArrowLeft size={18} />
                            J'ai déjà un compte
                        </Link>
                    </motion.div>
                </div>

                {/* Footer text */}
                <p style={{
                    textAlign: 'center',
                    marginTop: 20,
                    fontFamily: 'Rajdhani, sans-serif',
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                    letterSpacing: '0.05em'
                }}>
                    © 2024 Electro Confirm Pro. Tous droits réservés.
                </p>
            </motion.div>
        </div>
    );
}


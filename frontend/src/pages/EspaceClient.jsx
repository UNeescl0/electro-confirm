import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ShoppingCart, LogOut, User, Mail, Phone,
    Package, Clock, CheckCircle, Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { commandesService } from '../services/api';

function StatCard({ icon: Icon, label, value, color, delay = 0 }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.4 }}
            style={{
                background: 'var(--bg-card)',
                border: `1px solid ${color}22`,
                borderRadius: 12,
                padding: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                cursor: 'default'
            }}
        >
            <div style={{
                width: 48, height: 48,
                borderRadius: 12,
                background: `${color}18`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
            }}>
                <Icon size={22} color={color} />
            </div>
            <div>
                <div style={{
                    fontFamily: 'Rajdhani, sans-serif',
                    fontSize: '0.75rem',
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    marginBottom: 4
                }}>
                    {label}
                </div>
                <div style={{
                    fontFamily: 'Orbitron, monospace',
                    fontSize: '1.3rem',
                    fontWeight: 700,
                    color
                }}>
                    {value}
                </div>
            </div>
        </motion.div>
    );
}

export default function EspaceClient() {
    const { user, logout } = useAuth();
    const [stats, setStats] = useState({ total: 0, enAttente: 0, confirmees: 0 });
    const [recentes, setRecentes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadCommandes();
    }, []);

    const loadCommandes = async () => {
        try {
            const res = await commandesService.getAll({ client_id: user?.client_id, limit: 3 });
            const data = res.data.data || [];
            setRecentes(data);
            setStats({
                total: data.length,
                enAttente: data.filter(c => c.statut === 'En attente').length,
                confirmees: data.filter(c => c.statut === 'Confirmée').length
            });
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 16px' }}>
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ marginBottom: 32 }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                    <User size={28} color="var(--electric-blue)" />
                    <h1 style={{
                        fontFamily: 'Orbitron, monospace',
                        fontSize: '1.4rem',
                        color: 'var(--electric-blue)',
                        margin: 0,
                        textShadow: '0 0 20px rgba(0,212,255,0.3)'
                    }}>
                        MON ESPACE CLIENT
                    </h1>
                </div>
                <p style={{
                    fontFamily: 'Rajdhani, sans-serif',
                    color: 'var(--text-secondary)',
                    fontSize: '0.9rem',
                    margin: 0
                }}>
                    Bienvenue, <strong style={{ color: 'var(--text-primary)' }}>{user?.nom}</strong>. Gérez vos commandes et votre profil.
                </p>
            </motion.div>

            {/* Profile card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-dim)',
                    borderRadius: 12,
                    padding: '24px',
                    marginBottom: 24,
                    position: 'relative',
                    overflow: 'hidden'
                }}
            >
                <div style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0,
                    height: 2,
                    background: 'var(--gradient-blue)'
                }} />
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '24px 48px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <User size={18} color="var(--electric-blue)" />
                        <div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'Rajdhani,sans-serif' }}>NOM</div>
                            <div style={{ fontSize: '0.95rem', color: 'var(--text-primary)', fontWeight: 600 }}>{user?.nom}</div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Mail size={18} color="var(--electric-yellow)" />
                        <div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'Rajdhani,sans-serif' }}>EMAIL</div>
                            <div style={{ fontSize: '0.95rem', color: 'var(--text-primary)', fontWeight: 600 }}>{user?.email}</div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Phone size={18} color="var(--neon-green)" />
                        <div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'Rajdhani,sans-serif' }}>ID CLIENT</div>
                            <div style={{ fontSize: '0.95rem', color: 'var(--text-primary)', fontWeight: 600 }}>#{user?.client_id}</div>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Stats */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 16,
                marginBottom: 24
            }}>
                <StatCard icon={Package} label="Commandes" value={stats.total} color="#00d4ff" delay={0.15} />
                <StatCard icon={Clock} label="En attente" value={stats.enAttente} color="#ffd700" delay={0.2} />
                <StatCard icon={CheckCircle} label="Confirmées" value={stats.confirmees} color="#00ff88" delay={0.25} />
            </div>

            {/* Actions */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 12,
                    marginBottom: 32
                }}
            >
                <Link
                    to="/espace-client/commande"
                    className="btn btn-primary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                    <ShoppingCart size={18} />
                    Nouvelle commande
                </Link>

                <button
                    className="btn btn-outline"
                    onClick={logout}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                    <LogOut size={18} />
                    Déconnexion
                </button>
            </motion.div>

            {/* Recent orders */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
            >
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 16
                }}>
                    <Zap size={18} color="var(--electric-yellow)" />
                    <h3 style={{
                        fontFamily: 'Orbitron, monospace',
                        fontSize: '0.9rem',
                        color: 'var(--electric-yellow)',
                        margin: 0,
                        letterSpacing: '0.05em'
                    }}>
                        DERNIÈRES COMMANDES
                    </h3>
                </div>

                <div style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-dim)',
                    borderRadius: 12,
                    overflow: 'hidden'
                }}>
                    {loading ? (
                        <div style={{ padding: 30, textAlign: 'center', color: 'var(--text-secondary)' }}>
                            Chargement...
                        </div>
                    ) : recentes.length === 0 ? (
                        <div style={{ padding: 30, textAlign: 'center', color: 'var(--text-secondary)' }}>
                            Aucune commande pour le moment.
                        </div>
                    ) : (
                        recentes.map(cmd => (
                            <div key={cmd.id} style={{
                                padding: '16px 20px',
                                borderBottom: '1px solid var(--border-dim)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}>
                                <div>
                                    <div style={{
                                        fontFamily: 'Orbitron, monospace',
                                        fontSize: '0.8rem',
                                        color: 'var(--electric-blue)',
                                        marginBottom: 4
                                    }}>
                                        {cmd.reference_commande}
                                    </div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                        {cmd.produit}
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{
                                        fontFamily: 'Orbitron, monospace',
                                        fontSize: '0.85rem',
                                        color: 'var(--electric-yellow)',
                                        fontWeight: 700
                                    }}>
                                        {parseFloat(cmd.montant).toFixed(2)} DH
                                    </div>
                                    <span className={`badge badge-${cmd.statut === 'En attente' ? 'attente' : cmd.statut === 'Confirmée' ? 'confirmee' : 'annulee'}`}>
                                        {cmd.statut}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </motion.div>
        </div>
    );
}

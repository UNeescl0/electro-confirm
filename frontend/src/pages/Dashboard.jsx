import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Zap, ShoppingCart, CheckCircle,
    XCircle, Clock, TrendingUp, Activity
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { commandesService } from '../services/api';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

// ── Stat Card ──
function StatCard({ icon: Icon, label, value, color, gradient, delay = 0 }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.4 }}
            whileHover={{ y: -4 }}
            style={{
                background: 'var(--bg-card)',
                border: `1px solid ${color}22`,
                borderRadius: 12,
                padding: '20px',
                position: 'relative',
                overflow: 'hidden',
                cursor: 'default'
            }}
        >
            <div style={{
                position: 'absolute', top: -20, right: -20,
                width: 100, height: 100,
                borderRadius: '50%',
                background: `${color}10`,
                filter: 'blur(20px)'
            }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <div style={{
                        fontFamily: 'Rajdhani, sans-serif',
                        fontSize: '0.75rem',
                        color: 'var(--text-secondary)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        marginBottom: 8
                    }}>
                        {label}
                    </div>
                    <div style={{
                        fontFamily: 'Orbitron, monospace',
                        fontSize: '2rem',
                        fontWeight: 700,
                        color,
                        textShadow: `0 0 20px ${color}55`
                    }}>
                        {value}
                    </div>
                </div>
                <div style={{
                    width: 48, height: 48,
                    borderRadius: 12,
                    background: gradient,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: `0 4px 20px ${color}33`
                }}>
                    <Icon size={24} color="#000" />
                </div>
            </div>

            <div style={{
                marginTop: 16, height: 2,
                background: `${color}20`,
                borderRadius: 1,
                overflow: 'hidden'
            }}>
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '70%' }}
                    transition={{ delay: delay + 0.3, duration: 0.8 }}
                    style={{ height: '100%', background: gradient, borderRadius: 1 }}
                />
            </div>
        </motion.div>
    );
}

// ── Badge Statut ──
function StatutBadge({ statut }) {
    const cfg = {
        'En attente':   { cls: 'badge-attente',     dot: '#ffd700' },
        'Confirmée':    { cls: 'badge-confirmee',   dot: '#00ff88' },
        'Annulée':      { cls: 'badge-annulee',     dot: '#ff2d2d' },
        'Sans réponse': { cls: 'badge-sans-reponse',dot: '#9d00ff' },
        'Erreur envoi': { cls: 'badge-erreur',      dot: '#ff6b00' },
    }[statut] || { cls: 'badge-attente', dot: '#ffd700' };

    return (
        <span className={`badge ${cfg.cls}`}>
            <span style={{ width:6, height:6, borderRadius:'50%', background:cfg.dot, display:'inline-block' }} />
            {statut}
        </span>
    );
}

// ── Tooltip custom ──
const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-bright)',
            borderRadius: 8, padding: '10px 14px'
        }}>
            <div style={{ fontFamily:'Rajdhani,sans-serif', fontSize:'0.8rem', color:'var(--text-secondary)', marginBottom:4 }}>{label}</div>
            {payload.map((e,i) => (
                <div key={i} style={{ fontFamily:'Orbitron,monospace', fontSize:'0.9rem', color:e.color, fontWeight:700 }}>{e.value}</div>
            ))}
        </div>
    );
};

const chartData = [
    { jour: 'Lun', commandes: 4, confirmees: 3 },
    { jour: 'Mar', commandes: 7, confirmees: 5 },
    { jour: 'Mer', commandes: 5, confirmees: 4 },
    { jour: 'Jeu', commandes: 9, confirmees: 7 },
    { jour: 'Ven', commandes: 12, confirmees: 10 },
    { jour: 'Sam', commandes: 6, confirmees: 5 },
    { jour: 'Dim', commandes: 3, confirmees: 2 },
];

export default function Dashboard() {
    const [stats, setStats]       = useState(null);
    const [commandes, setCommandes] = useState([]);
    const [loading, setLoading]   = useState(true);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try {
            const res = await commandesService.getAll({ limit: 5 });
            setStats(res.data.stats);
            setCommandes(res.data.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const pieData = stats ? [
        { name: 'Confirmées',    value: parseInt(stats.confirmees)   || 0, color: '#00ff88' },
        { name: 'En attente',    value: parseInt(stats.en_attente)   || 0, color: '#ffd700' },
        { name: 'Annulées',      value: parseInt(stats.annulees)     || 0, color: '#ff2d2d' },
        { name: 'Sans réponse',  value: parseInt(stats.sans_reponse) || 0, color: '#9d00ff' },
    ] : [];

    if (loading) return (
        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:400, gap:12 }}>
            <Zap size={24} color="var(--electric-blue)" style={{ animation:'spin 1s linear infinite' }} />
            <span style={{ fontFamily:'Orbitron,monospace', color:'var(--electric-blue)', fontSize:'0.9rem' }}>CHARGEMENT...</span>
        </div>
    );

    return (
        <div style={{ display:'flex', flexDirection:'column', gap:24 }}>

            {/* Titre */}
            <motion.div initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }}>
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <Zap size={28} color="var(--electric-blue)" />
                    <div>
                        <h1 style={{ fontSize:'1.4rem', color:'var(--electric-blue)', margin:0 }}>TABLEAU DE BORD</h1>
                        <p style={{ fontFamily:'Rajdhani,sans-serif', color:'var(--text-secondary)', fontSize:'0.85rem', margin:0 }}>
                            Vue d'ensemble en temps réel
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Stats */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))', gap:16 }}>
                <StatCard icon={ShoppingCart} label="Total Commandes" value={stats?.total||0}        color="#00d4ff" gradient="var(--gradient-blue)"   delay={0}   />
                <StatCard icon={CheckCircle}  label="Confirmées"       value={stats?.confirmees||0}   color="#00ff88" gradient="var(--gradient-green)"  delay={0.1} />
                <StatCard icon={Clock}        label="En Attente"       value={stats?.en_attente||0}   color="#ffd700" gradient="var(--gradient-orange)" delay={0.2} />
                <StatCard icon={XCircle}      label="Annulées"         value={stats?.annulees||0}     color="#ff2d2d" gradient="var(--gradient-danger)" delay={0.3} />
                <StatCard icon={TrendingUp}   label="CA Confirmé"
                    value={`${parseFloat(stats?.ca_confirme||0).toFixed(0)} DH`}
                    color="#9d00ff" gradient="var(--gradient-purple)" delay={0.4}
                />
            </div>

            {/* Graphiques */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 360px', gap:16 }}>

                {/* Area Chart */}
                <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.5 }} className="card">
                    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20 }}>
                        <Activity size={18} color="var(--electric-blue)" />
                        <h4 style={{ fontFamily:'Orbitron,monospace', fontSize:'0.75rem', color:'var(--electric-blue)', margin:0 }}>
                            ACTIVITÉ — 7 DERNIERS JOURS
                        </h4>
                    </div>
                    <ResponsiveContainer width="100%" height={220}>
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="gBlue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#00d4ff" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="gGreen" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#00ff88" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#00ff88" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="jour" tick={{ fill:'#8899aa', fontSize:12, fontFamily:'Rajdhani' }} axisLine={{ stroke:'rgba(255,255,255,0.1)' }} />
                            <YAxis tick={{ fill:'#8899aa', fontSize:12 }} axisLine={{ stroke:'rgba(255,255,255,0.1)' }} />
                            <Tooltip content={<CustomTooltip />} />
                            <Area type="monotone" dataKey="commandes"  stroke="#00d4ff" fill="url(#gBlue)"  strokeWidth={2} dot={{ fill:'#00d4ff', r:4 }} />
                            <Area type="monotone" dataKey="confirmees" stroke="#00ff88" fill="url(#gGreen)" strokeWidth={2} dot={{ fill:'#00ff88', r:4 }} />
                        </AreaChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Donut */}
                <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.6 }} className="card">
                    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20 }}>
                        <Activity size={18} color="var(--electric-yellow)" />
                        <h4 style={{ fontFamily:'Orbitron,monospace', fontSize:'0.75rem', color:'var(--electric-yellow)', margin:0 }}>
                            RÉPARTITION STATUTS
                        </h4>
                    </div>
                    <ResponsiveContainer width="100%" height={160}>
                        <PieChart>
                            <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                                {pieData.map((e,i) => <Cell key={i} fill={e.color} />)}
                            </Pie>
                            <Tooltip contentStyle={{ background:'var(--bg-elevated)', border:'1px solid var(--border-bright)', borderRadius:8 }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                        {pieData.map(item => (
                            <div key={item.name} style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                                    <div style={{ width:10, height:10, borderRadius:2, background:item.color }} />
                                    <span style={{ fontFamily:'Rajdhani,sans-serif', fontSize:'0.85rem', color:'var(--text-secondary)' }}>{item.name}</span>
                                </div>
                                <span style={{ fontFamily:'Orbitron,monospace', fontSize:'0.8rem', color:item.color, fontWeight:700 }}>{item.value}</span>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Dernières commandes */}
            <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.7 }} className="card">
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <ShoppingCart size={18} color="var(--electric-yellow)" />
                        <h4 style={{ fontFamily:'Orbitron,monospace', fontSize:'0.75rem', color:'var(--electric-yellow)', margin:0 }}>
                            DERNIÈRES COMMANDES
                        </h4>
                    </div>
                    <a href="/commandes" style={{ fontFamily:'Rajdhani,sans-serif', fontSize:'0.8rem', color:'var(--electric-blue)', textDecoration:'none' }}>
                        Voir tout →
                    </a>
                </div>

                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Référence</th>
                                <th>Client</th>
                                <th>Produit</th>
                                <th>Montant</th>
                                <th>Statut</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {commandes.length === 0 ? (
                                <tr><td colSpan={6} style={{ textAlign:'center', padding:30, color:'var(--text-secondary)' }}>Aucune commande</td></tr>
                            ) : commandes.map(cmd => (
                                <tr key={cmd.id}>
                                    <td>
                                        <span style={{ fontFamily:'Orbitron,monospace', fontSize:'0.72rem', color:'var(--electric-blue)' }}>
                                            {cmd.reference_commande}
                                        </span>
                                    </td>
                                    <td>{cmd.client_nom}</td>
                                    <td style={{ maxWidth:180, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{cmd.produit}</td>
                                    <td>
                                        <span style={{ fontFamily:'Orbitron,monospace', fontSize:'0.8rem', color:'var(--electric-yellow)', fontWeight:700 }}>
                                            {parseFloat(cmd.montant).toFixed(2)} DH
                                        </span>
                                    </td>
                                    <td><StatutBadge statut={cmd.statut} /></td>
                                    <td style={{ color:'var(--text-secondary)', fontSize:'0.85rem' }}>
                                        {format(new Date(cmd.date_commande), 'dd MMM yyyy', { locale: fr })}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
}
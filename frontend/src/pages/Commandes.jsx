import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShoppingCart, Plus, Search, RefreshCw,
    CheckCircle, XCircle, Clock, AlertTriangle,
    Send, Trash2
} from 'lucide-react';
import { commandesService, clientsService } from '../services/api';
import API from '../services/api';
import toast, { Toaster } from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

// ── Badge ──
function StatutBadge({ statut }) {
    const map = {
        'En attente':   { cls:'badge-attente',      Icon: Clock         },
        'Confirmée':    { cls:'badge-confirmee',    Icon: CheckCircle   },
        'Annulée':      { cls:'badge-annulee',      Icon: XCircle       },
        'Sans réponse': { cls:'badge-sans-reponse', Icon: AlertTriangle },
        'Erreur envoi': { cls:'badge-erreur',       Icon: AlertTriangle },
    };
    const { cls, Icon } = map[statut] || map['En attente'];
    return (
        <span className={`badge ${cls}`}>
            <Icon size={11} />
            {statut}
        </span>
    );
}

// ── Modal ──
function ModalCommande({ onClose, onSuccess }) {
    const [clients, setClients]               = useState([]);
    const [articles, setArticles]             = useState([]);
    const [categories, setCategories]         = useState([]);
    const [articlesFiltres, setArticlesFiltres] = useState([]);
    const [prixUnitaire, setPrixUnitaire]     = useState(0);
    const [loading, setLoading]               = useState(false);

    const [form, setForm] = useState({
        client_id: '',
        categorie: '',
        article_id: '',
        produit: '',
        quantite: 1,
        montant: '',
        notes: ''
    });

    // Charger clients + articles
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [cliRes, artRes] = await Promise.all([
                    clientsService.getAll(),
                    API.get('/articles')
                ]);
                const arts = artRes.data.data || [];
                setClients(cliRes.data.data || []);
                setArticles(arts);
                setCategories([...new Set(arts.map(a => a.categorie))]);
            } catch (err) {
                console.error('Erreur chargement:', err);
            }
        };
        fetchData();
    }, []);

    // Filtrer articles quand catégorie change
    useEffect(() => {
        if (form.categorie) {
            const filtres = articles.filter(a => a.categorie === form.categorie);
            setArticlesFiltres(filtres);
            setForm(f => ({ ...f, article_id: '', produit: '', montant: '' }));
            setPrixUnitaire(0);
        }
    }, [form.categorie, articles]);

    // Calcul automatique montant
    useEffect(() => {
        if (prixUnitaire && form.quantite) {
            const total = (prixUnitaire * Number(form.quantite)).toFixed(2);
            setForm(f => ({ ...f, montant: total }));
        }
    }, [prixUnitaire, form.quantite]);

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const handleArticleChange = (e) => {
        const id = e.target.value;
        const article = articles.find(a => a.id === parseInt(id));
        if (article) {
            setPrixUnitaire(article.prix_unitaire);
            setForm(f => ({ ...f, article_id: id, produit: article.nom }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await commandesService.create({
                client_id: parseInt(form.client_id),
                produit:   form.produit,
                categorie: form.categorie,
                quantite:  parseInt(form.quantite),
                montant:   parseFloat(form.montant),
                notes:     form.notes
            });
            toast.success('✅ Commande créée ! WhatsApp envoyé.');
            onSuccess();
            onClose();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur création');
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            onClick={onClose}
            style={{
                position:'fixed', inset:0,
                background:'rgba(0,0,0,0.85)',
                backdropFilter:'blur(8px)',
                display:'flex', alignItems:'center', justifyContent:'center',
                zIndex:1000, padding:24
            }}
        >
            <motion.div
                initial={{ scale:0.9, y:20 }} animate={{ scale:1, y:0 }} exit={{ scale:0.9, y:20 }}
                onClick={e => e.stopPropagation()}
                style={{
                    background:'var(--bg-card)',
                    border:'1px solid var(--border-bright)',
                    borderRadius:16, padding:32,
                    width:'100%', maxWidth:540,
                    maxHeight:'90vh', overflowY:'auto'
                }}
            >
                {/* Header */}
                <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:28 }}>
                    <div style={{
                        width:40, height:40, borderRadius:10,
                        background:'var(--gradient-blue)',
                        display:'flex', alignItems:'center', justifyContent:'center'
                    }}>
                        <Plus size={20} color="#000" />
                    </div>
                    <div>
                        <h3 style={{ fontFamily:'Orbitron,monospace', fontSize:'0.9rem', color:'var(--electric-blue)', margin:0 }}>
                            NOUVELLE COMMANDE
                        </h3>
                        <p style={{ fontFamily:'Rajdhani,sans-serif', color:'var(--text-secondary)', fontSize:'0.8rem', margin:0 }}>
                            Message WhatsApp automatique
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:16 }}>

                    {/* Client */}
                    <div>
                        <label className="input-label">👤 Client *</label>
                        <select
                            className="input"
                            value={form.client_id}
                            onChange={e => set('client_id', e.target.value)}
                            required
                        >
                            <option value="">Sélectionner un client...</option>
                            {clients.map(c => (
                                <option key={c.id} value={c.id}>
                                    {c.nom} — {c.telephone}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Catégorie */}
                    <div>
                        <label className="input-label">📦 Catégorie *</label>
                        <select
                            className="input"
                            value={form.categorie}
                            onChange={e => set('categorie', e.target.value)}
                            required
                        >
                            <option value="">-- Choisir une catégorie --</option>
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    {/* Article */}
                    {form.categorie && (
                        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}>
                            <label className="input-label">🔌 Article *</label>
                            <select
                                className="input"
                                value={form.article_id}
                                onChange={handleArticleChange}
                                required
                            >
                                <option value="">-- Choisir un article --</option>
                                {articlesFiltres.map(a => (
                                    <option key={a.id} value={a.id}>
                                        {a.nom} — {a.prix_unitaire} DH
                                    </option>
                                ))}
                            </select>
                        </motion.div>
                    )}

                    {/* Prix unitaire */}
                    {prixUnitaire > 0 && (
                        <motion.div
                            initial={{ opacity:0 }} animate={{ opacity:1 }}
                            style={{
                                padding:'10px 14px',
                                background:'rgba(0,212,255,0.08)',
                                border:'1px solid rgba(0,212,255,0.2)',
                                borderRadius:10,
                                color:'var(--electric-blue)',
                                fontSize:'0.92rem'
                            }}
                        >
                            💰 Prix unitaire : <strong>{prixUnitaire} DH</strong>
                        </motion.div>
                    )}

                    {/* Quantité */}
                    {form.article_id && (
                        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}>
                            <label className="input-label">Quantité</label>
                            <input
                                type="number"
                                className="input"
                                min="1"
                                value={form.quantite}
                                onChange={e => set('quantite', e.target.value)}
                                required
                            />
                        </motion.div>
                    )}

                    {/* Montant calculé automatiquement */}
                    {form.montant && (
                        <motion.div
                            initial={{ opacity:0 }} animate={{ opacity:1 }}
                            style={{
                                padding:'12px 14px',
                                background:'rgba(57,255,20,0.08)',
                                border:'1px solid rgba(57,255,20,0.2)',
                                borderRadius:10,
                                color:'var(--neon-green)',
                                fontWeight:700,
                                fontSize:'1rem'
                            }}
                        >
                            🧾 Montant total : <strong>{form.montant} DH</strong>
                        </motion.div>
                    )}

                    {/* Notes */}
                    <div>
                        <label className="input-label">Notes</label>
                        <textarea
                            className="input"
                            placeholder="Informations supplémentaires..."
                            rows={3}
                            value={form.notes}
                            onChange={e => set('notes', e.target.value)}
                        />
                    </div>

                    {/* Preview WhatsApp */}
                    {form.produit && form.montant && (
                        <motion.div
                            initial={{ opacity:0 }} animate={{ opacity:1 }}
                            style={{
                                background:'rgba(0,212,255,0.04)',
                                border:'1px solid var(--border-dim)',
                                borderRadius:8, padding:14
                            }}
                        >
                            <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:8 }}>
                                <Send size={13} color="var(--neon-green)" />
                                <span style={{
                                    fontFamily:'Rajdhani,sans-serif',
                                    fontSize:'0.72rem',
                                    color:'var(--neon-green)',
                                    textTransform:'uppercase',
                                    letterSpacing:'0.1em'
                                }}>
                                    Aperçu message WhatsApp
                                </span>
                            </div>
                            <p style={{
                                fontFamily:'Inter,sans-serif',
                                fontSize:'0.83rem',
                                color:'var(--text-secondary)',
                                lineHeight:1.6, margin:0
                            }}>
                                Bonjour ! Votre commande{' '}
                                <strong style={{ color:'var(--electric-blue)' }}>{form.produit}</strong>{' '}
                                d'un montant de{' '}
                                <strong style={{ color:'var(--electric-yellow)' }}>
                                    {parseFloat(form.montant||0).toFixed(2)} DH
                                </strong>{' '}
                                est prête. Répondez{' '}
                                <strong style={{ color:'var(--neon-green)' }}>1</strong> pour confirmer ou{' '}
                                <strong style={{ color:'var(--danger-red)' }}>2</strong> pour annuler.
                            </p>
                        </motion.div>
                    )}

                    {/* Boutons */}
                    <div style={{ display:'flex', gap:12, marginTop:8 }}>
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn btn-outline"
                            style={{ flex:1 }}
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ flex:1 }}
                            disabled={loading || !form.article_id || !form.client_id}
                        >
                            {loading
                                ? <RefreshCw size={15} style={{ animation:'spin 1s linear infinite' }} />
                                : <Send size={15} />
                            }
                            {loading ? 'Création...' : 'Créer & Envoyer'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
}

// ── Page principale ──
export default function Commandes() {
    const [commandes, setCommandes] = useState([]);
    const [stats, setStats]         = useState(null);
    const [loading, setLoading]     = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [search, setSearch]       = useState('');
    const [filtre, setFiltre]       = useState('');

    useEffect(() => { load(); }, [filtre]);

    const load = async () => {
        setLoading(true);
        try {
            const params = filtre ? { statut: filtre } : {};
            const res = await commandesService.getAll(params);
            setCommandes(res.data.data);
            setStats(res.data.stats);
        } catch {
            toast.error('Erreur de chargement');
        } finally {
            setLoading(false);
        }
    };

    const updateStatut = async (id, statut) => {
        try {
            await commandesService.updateStatut(id, statut);
            toast.success(`Statut → ${statut}`);
            load();
        } catch {
            toast.error('Erreur mise à jour');
        }
    };

    const del = async (id, ref) => {
        if (!window.confirm(`Supprimer ${ref} ?`)) return;
        try {
            await commandesService.delete(id);
            toast.success('Supprimée');
            load();
        } catch {
            toast.error('Erreur suppression');
        }
    };

    const filtered = commandes.filter(c => {
        if (!search) return true;
        const s = search.toLowerCase();
        return (
            c.reference_commande.toLowerCase().includes(s) ||
            c.client_nom.toLowerCase().includes(s) ||
            c.produit.toLowerCase().includes(s)
        );
    });

    const statuts = ['','En attente','Confirmée','Annulée','Sans réponse','Erreur envoi'];

    return (
        <div style={{ display:'flex', flexDirection:'column', gap:24 }}>
            <Toaster position="top-right" toastOptions={{
                style:{
                    background:'var(--bg-elevated)',
                    color:'var(--text-primary)',
                    border:'1px solid var(--border-bright)'
                }
            }} />

            {/* Header */}
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <ShoppingCart size={28} color="var(--electric-yellow)" />
                    <div>
                        <h1 style={{
                            fontFamily:'Orbitron,monospace',
                            fontSize:'1.4rem',
                            color:'var(--electric-yellow)',
                            margin:0
                        }}>
                            COMMANDES
                        </h1>
                        <p style={{
                            fontFamily:'Rajdhani,sans-serif',
                            color:'var(--text-secondary)',
                            fontSize:'0.85rem',
                            margin:0
                        }}>
                            {stats?.total || 0} commandes au total
                        </p>
                    </div>
                </div>
                <div style={{ display:'flex', gap:12 }}>
                    <button onClick={load} className="btn btn-outline">
                        <RefreshCw size={15} /> Actualiser
                    </button>
                    <button onClick={() => setShowModal(true)} className="btn btn-primary">
                        <Plus size={15} /> Nouvelle Commande
                    </button>
                </div>
            </div>

            {/* Filtres */}
            <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
                <div style={{ position:'relative', flex:1, minWidth:200 }}>
                    <Search size={15} color="var(--text-muted)" style={{
                        position:'absolute', left:12,
                        top:'50%', transform:'translateY(-50%)'
                    }} />
                    <input
                        type="text"
                        className="input"
                        placeholder="Rechercher..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        style={{ paddingLeft:38 }}
                    />
                </div>
                {statuts.map(s => (
                    <button
                        key={s||'tous'}
                        onClick={() => setFiltre(s)}
                        style={{
                            padding:'8px 14px', borderRadius:8, cursor:'pointer',
                            border: filtre === s
                                ? '1px solid var(--electric-blue)'
                                : '1px solid var(--border-dim)',
                            background: filtre === s
                                ? 'rgba(0,212,255,0.1)'
                                : 'transparent',
                            color: filtre === s
                                ? 'var(--electric-blue)'
                                : 'var(--text-secondary)',
                            fontFamily:'Rajdhani,sans-serif',
                            fontSize:'0.85rem', fontWeight:600,
                            transition:'all 0.2s', whiteSpace:'nowrap'
                        }}
                    >
                        {s || 'Tous'}
                    </button>
                ))}
            </div>

            {/* Tableau */}
            <motion.div
                initial={{ opacity:0 }}
                animate={{ opacity:1 }}
                className="card"
                style={{ padding:0 }}
            >
                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Référence</th>
                                <th>Client</th>
                                <th>Produit</th>
                                <th>Qté</th>
                                <th>Montant</th>
                                <th>Statut</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={8} style={{ textAlign:'center', padding:40 }}>
                                        <RefreshCw size={22} color="var(--electric-blue)"
                                            style={{ animation:'spin 1s linear infinite' }} />
                                    </td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={8} style={{
                                        textAlign:'center', padding:40,
                                        color:'var(--text-secondary)'
                                    }}>
                                        Aucune commande
                                    </td>
                                </tr>
                            ) : filtered.map((cmd, i) => (
                                <motion.tr
                                    key={cmd.id}
                                    initial={{ opacity:0, x:-10 }}
                                    animate={{ opacity:1, x:0 }}
                                    transition={{ delay: i * 0.04 }}
                                >
                                    <td>
                                        <span style={{
                                            fontFamily:'Orbitron,monospace',
                                            fontSize:'0.7rem',
                                            color:'var(--electric-blue)'
                                        }}>
                                            {cmd.reference_commande}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ fontWeight:600 }}>{cmd.client_nom}</div>
                                        <div style={{
                                            fontSize:'0.78rem',
                                            color:'var(--text-secondary)'
                                        }}>
                                            {cmd.client_telephone}
                                        </div>
                                    </td>
                                    <td style={{
                                        maxWidth:170,
                                        overflow:'hidden',
                                        textOverflow:'ellipsis',
                                        whiteSpace:'nowrap'
                                    }}>
                                        {cmd.produit}
                                    </td>
                                    <td style={{ color:'var(--text-secondary)' }}>
                                        ×{cmd.quantite}
                                    </td>
                                    <td>
                                        <span style={{
                                            fontFamily:'Orbitron,monospace',
                                            fontSize:'0.78rem',
                                            color:'var(--electric-yellow)',
                                            fontWeight:700
                                        }}>
                                            {parseFloat(cmd.montant).toFixed(2)} DH
                                        </span>
                                    </td>
                                    <td><StatutBadge statut={cmd.statut} /></td>
                                    <td style={{
                                        color:'var(--text-secondary)',
                                        fontSize:'0.83rem'
                                    }}>
                                        {format(new Date(cmd.date_commande), 'dd/MM/yy', { locale:fr })}
                                    </td>
                                    <td>
                                        <div style={{ display:'flex', gap:6 }}>
                                            {cmd.statut === 'En attente' && (<>
                                                <button
                                                    onClick={() => updateStatut(cmd.id,'Confirmée')}
                                                    title="Confirmer"
                                                    style={{
                                                        width:30, height:30, borderRadius:6,
                                                        border:'none',
                                                        background:'rgba(0,255,136,0.1)',
                                                        color:'var(--neon-green)',
                                                        cursor:'pointer',
                                                        display:'flex', alignItems:'center', justifyContent:'center'
                                                    }}
                                                >
                                                    <CheckCircle size={13} />
                                                </button>
                                                <button
                                                    onClick={() => updateStatut(cmd.id,'Annulée')}
                                                    title="Annuler"
                                                    style={{
                                                        width:30, height:30, borderRadius:6,
                                                        border:'none',
                                                        background:'rgba(255,45,45,0.1)',
                                                        color:'var(--danger-red)',
                                                        cursor:'pointer',
                                                        display:'flex', alignItems:'center', justifyContent:'center'
                                                    }}
                                                >
                                                    <XCircle size={13} />
                                                </button>
                                            </>)}
                                            <button
                                                onClick={() => del(cmd.id, cmd.reference_commande)}
                                                title="Supprimer"
                                                style={{
                                                    width:30, height:30, borderRadius:6,
                                                    border:'none',
                                                    background:'rgba(255,107,0,0.1)',
                                                    color:'var(--electric-orange)',
                                                    cursor:'pointer',
                                                    display:'flex', alignItems:'center', justifyContent:'center'
                                                }}
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>

            <AnimatePresence>
                {showModal && (
                    <ModalCommande
                        onClose={() => setShowModal(false)}
                        onSuccess={load}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
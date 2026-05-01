import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function NouvelleCommandeClient() {
    const { token } = useAuth();
    const navigate = useNavigate();

    const [articles, setArticles] = useState([]);
    const [categories, setCategories] = useState([]);
    const [articlesFiltres, setArticlesFiltres] = useState([]);

    const [form, setForm] = useState({
        categorie: '',
        article_id: '',
        produit: '',
        quantite: 1,
        montant: '',
        notes: ''
    });

    const [prixUnitaire, setPrixUnitaire] = useState(0);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Charger les articles au démarrage
    useEffect(() => {
        const fetchArticles = async () => {
            try {
                const res = await API.get('/articles');
                const data = res.data.data || [];
                setArticles(data);

                // Extraire les catégories uniques
                const cats = [...new Set(data.map(a => a.categorie))];
                setCategories(cats);
            } catch (err) {
                console.error('Erreur chargement articles:', err);
            }
        };
        fetchArticles();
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

    // Calculer montant quand article ou quantité change
    useEffect(() => {
        if (prixUnitaire && form.quantite) {
            const total = (prixUnitaire * form.quantite).toFixed(2);
            setForm(f => ({ ...f, montant: total }));
        }
    }, [prixUnitaire, form.quantite]);

    const handleArticleChange = (e) => {
        const id = e.target.value;
        const article = articles.find(a => a.id === parseInt(id));
        if (article) {
            setPrixUnitaire(article.prix_unitaire);
            setForm(f => ({
                ...f,
                article_id: id,
                produit: article.nom
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        setLoading(true);

        try {
            const res = await API.post('/client/commandes', {
                produit: form.produit,
                categorie: form.categorie,
                quantite: form.quantite,
                montant: form.montant,
                notes: form.notes
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setMessage(`✅ Commande créée : ${res.data.data.reference_commande}`);
            setForm({
                categorie: '',
                article_id: '',
                produit: '',
                quantite: 1,
                montant: '',
                notes: ''
            });
            setPrixUnitaire(0);
            setArticlesFiltres([]);
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors de la création');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: 24 }}>
            <div className="card" style={{ maxWidth: 700, margin: '0 auto' }}>

                {/* Bouton retour */}
                <button
                    className="btn btn-outline"
                    onClick={() => navigate('/espace-client')}
                    style={{ marginBottom: 20 }}
                >
                    ← Retour
                </button>

                <h1 style={{ color: 'var(--electric-yellow)', marginBottom: 16 }}>
                    Nouvelle commande
                </h1>

                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>

                    {/* Catégorie */}
                    <div>
                        <label className="input-label">Catégorie</label>
                        <select
                            className="input"
                            value={form.categorie}
                            onChange={(e) => setForm({ ...form, categorie: e.target.value })}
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
                        <div>
                            <label className="input-label">Article</label>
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
                        </div>
                    )}

                    {/* Prix unitaire affiché */}
                    {prixUnitaire > 0 && (
                        <div style={{
                            padding: '10px 14px',
                            background: 'rgba(0,212,255,0.08)',
                            border: '1px solid rgba(0,212,255,0.2)',
                            borderRadius: 10,
                            color: 'var(--electric-blue)',
                            fontSize: '0.95rem'
                        }}>
                            💰 Prix unitaire : <strong>{prixUnitaire} DH</strong>
                        </div>
                    )}

                    {/* Quantité */}
                    {form.article_id && (
                        <div>
                            <label className="input-label">Quantité</label>
                            <input
                                className="input"
                                type="number"
                                min="1"
                                value={form.quantite}
                                onChange={(e) => setForm({ ...form, quantite: Number(e.target.value) })}
                                required
                            />
                        </div>
                    )}

                    {/* Montant calculé automatiquement */}
                    {form.montant && (
                        <div style={{
                            padding: '12px 14px',
                            background: 'rgba(57,255,20,0.08)',
                            border: '1px solid rgba(57,255,20,0.2)',
                            borderRadius: 10,
                            color: 'var(--neon-green)',
                            fontSize: '1rem',
                            fontWeight: 700
                        }}>
                            🧾 Montant total : <strong>{form.montant} DH</strong>
                        </div>
                    )}

                    {/* Notes */}
                    <div>
                        <label className="input-label">Notes (optionnel)</label>
                        <textarea
                            className="input"
                            rows="3"
                            value={form.notes}
                            onChange={(e) => setForm({ ...form, notes: e.target.value })}
                            placeholder="Informations supplémentaires..."
                        />
                    </div>

                    {message && (
                        <div style={{
                            padding: '12px 14px',
                            background: 'rgba(57,255,20,0.08)',
                            border: '1px solid rgba(57,255,20,0.2)',
                            borderRadius: 10,
                            color: 'var(--neon-green)'
                        }}>
                            {message}
                        </div>
                    )}

                    {error && (
                        <div style={{
                            padding: '12px 14px',
                            background: 'rgba(255,45,45,0.08)',
                            border: '1px solid rgba(255,45,45,0.2)',
                            borderRadius: 10,
                            color: '#ff9d9d'
                        }}>
                            {error}
                        </div>
                    )}

                    <button
                        className="btn btn-primary"
                        type="submit"
                        disabled={loading || !form.article_id}
                        style={{ marginTop: 8 }}
                    >
                        {loading ? 'Envoi...' : '📦 Envoyer la commande'}
                    </button>
                </form>
            </div>
        </div>
    );
}
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LoginAdmin() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const res = await API.post('/auth/login', { email, password });
            const { token, user } = res.data;

            if (user.role !== 'admin') {
                setError('Ce compte n’est pas un compte admin');
                return;
            }

            login(token, user);
            navigate('/admin/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur de connexion');
        }
    };

    return (
        <div style={{ maxWidth: 420, margin: '60px auto' }}>
            <h1>Connexion Admin</h1>
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
                <input
                    className="input"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <input
                    className="input"
                    type="password"
                    placeholder="Mot de passe"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                {error && <div style={{ color: 'red' }}>{error}</div>}
                <button className="btn btn-primary" type="submit">
                    Se connecter
                </button>
            </form>
        </div>
    );
}
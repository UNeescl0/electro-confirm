import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Commandes from './pages/Commandes';
import Login from './pages/Login';
import Signup from './pages/Signup';
import EspaceClient from './pages/EspaceClient';
import NouvelleCommandeClient from './pages/NouvelleCommandeClient';

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />

                <Route element={<ProtectedRoute role="client" />}>
                    <Route path="/espace-client" element={<EspaceClient />} />
                    <Route path="/espace-client/commande" element={<NouvelleCommandeClient />} />
                </Route>

                <Route element={<ProtectedRoute role="admin" />}>
                    <Route element={<Layout />}>
                        <Route path="/admin/dashboard" element={<Dashboard />} />
                        <Route path="/admin/commandes" element={<Commandes />} />
                    </Route>
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

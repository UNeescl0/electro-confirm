import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ role }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role && user?.role !== role) {
    if (user?.role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    }

    if (user?.role === 'client') {
      return <Navigate to="/espace-client" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
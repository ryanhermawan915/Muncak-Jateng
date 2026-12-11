import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, role }) {
  const { user, initialized } = useAuth();
  const location = useLocation();

  // 1. Tunggu sampai AuthContext selesai mengecek localStorage
  if (!initialized) return null;

  // 2. Jika belum login, lempar ke halaman login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3. Jika butuh role tertentu (misal admin) dan role tidak cocok, lempar ke beranda
  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }

  // 4. Jika aman, tampilkan halaman
  return children;
}
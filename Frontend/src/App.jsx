import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';

import Landing from './pages/public/Landing';
import Mountains from './pages/public/Mountains';
import MountainDetail from './pages/public/MountainDetail';
import Articles from './pages/public/Articles';
import ArticleDetail from './pages/public/ArticleDetail';
import QuotaCalendar from './pages/public/QuotaCalendar';
import WeatherInfo from './pages/public/WeatherInfo';
import Booking from './pages/public/Booking';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import MyBookings from './pages/public/MyBookings';
import TicketPrint from './pages/public/TicketPrint';
import Profile from './pages/public/Profile';

import Dashboard from './pages/admin/Dashboard';
import ManageMountains from './pages/admin/ManageMountains';
import ManageTrails from './pages/admin/ManageTrails';
import ManageSchedules from './pages/admin/ManageSchedules';
import ManageBookings from './pages/admin/ManageBookings';
import ManageUsers from './pages/admin/ManageUsers';

export default function App() {
  return (
    
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Landing />} />
            <Route path="/gunung" element={<Mountains />} />
            <Route path="/gunung/:id" element={<MountainDetail />} />
            <Route path="/artikel" element={<Articles />} />
            <Route path="/artikel/:slug" element={<ArticleDetail />} />
            <Route path="/kuota" element={<QuotaCalendar />} />
            <Route path="/cuaca" element={<WeatherInfo />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/pesan/:mountainId/:trailId"
              element={<ProtectedRoute><Booking /></ProtectedRoute>} />
            <Route path="/riwayat"
              element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
            <Route path="/tiket/:bookingId"
              element={<ProtectedRoute><TicketPrint /></ProtectedRoute>} />
            <Route path="/profil"
              element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          </Route>

          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="gunung" element={<ManageMountains />} />
            <Route path="jalur" element={<ManageTrails />} />
            <Route path="jadwal" element={<ManageSchedules />} />
            <Route path="pemesanan" element={<ManageBookings />} />
            <Route path="pengguna" element={<ManageUsers />} />
          </Route>

          <Route path="*" element={
            <div className="min-h-screen flex flex-col items-center justify-center">
              <h1 className="text-4xl font-bold text-gray-800">404</h1>
              <p className="text-gray-500 mt-2">Halaman tidak ditemukan</p>
              <a href="/" className="btn-primary mt-4">Kembali ke Beranda</a>
            </div>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
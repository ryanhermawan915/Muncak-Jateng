import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Mountain, Route, Calendar, Ticket, Users, LogOut, Home,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import logoImg from '../assets/images/logo.jpg';

const menu = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/gunung', label: 'Data Gunung', icon: Mountain },
  { to: '/admin/jalur', label: 'Jalur', icon: Route },
  { to: '/admin/jadwal', label: 'Jadwal & Kuota', icon: Calendar },
  { to: '/admin/pemesanan', label: 'Pemesanan', icon: Ticket },
  { to: '/admin/pengguna', label: 'Pengguna', icon: Users },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'bg-primary-600 text-white' : 'text-gray-600 hover:bg-gray-100'
    }`;

  return (
    <div className="min-h-screen flex bg-gray-50">
      <aside className="w-64 bg-white border-r hidden md:flex flex-col">
        {/* Logo */}
        <div className="p-4 border-b">
          <Link to="/" className="flex items-center gap-2">
            <img src={logoImg} alt="DakiJateng" className="h-17 w-auto" />
          </Link>
        </div>

        <nav className="p-3 space-y-1 flex-1">
          {menu.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.end} className={navClass}>
              <m.icon size={18} /> {m.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100"
          >
            <Home size={18} /> Ke Situs
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-red-600 hover:bg-red-50"
          >
            <LogOut size={18} /> Keluar
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
          <h1 className="font-semibold">Panel Admin</h1>
          <span className="text-sm text-gray-500">Halo, {user?.name}</span>
        </header>
        <main className="p-6 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
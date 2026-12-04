import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard, User, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import logoImg from '../assets/images/logo.jpg';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false); // State untuk Modal

  // Efek untuk mendeteksi scroll
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fungsi Logout dengan simulasi pop-up
  const handleLogout = () => {
    logout();
    setShowLogoutModal(true); // Tampilkan modal
    setTimeout(() => {
      setShowLogoutModal(false); // Sembunyikan modal setelah 2.5 detik
      navigate('/'); // Pindah ke beranda
    }, 2500);
  };

  const navClass = ({ isActive }) =>
    `px-4 py-2 rounded-lg text-lg font-bold transition-colors ${
      isActive ? 'text-primary-700 bg-primary-50' : 'text-gray-700 hover:text-primary-600'
    }`;

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          isScrolled
            ? 'bg-white/80 backdrop-blur-md shadow-md border-b border-gray-100'
            : 'bg-white border-b'
        }`}
      >
        <div className="w-full px-4 md:px-8 h-20 flex items-center justify-between relative">
          
          {/* KIRI: Logo */}
          <div className="flex items-center flex-shrink-0 z-10">
            <Link to="/">
              <img src={logoImg} alt="Muncak Jateng" className="h-14 w-auto" />
            </Link>
          </div>

          {/* TENGAH: Menu Utama */}
          <nav className="hidden md:flex items-center gap-2 absolute left-1/2 -translate-x-1/2">
            <NavLink to="/" className={navClass} end>Beranda</NavLink>
            <NavLink to="/gunung" className={navClass}>Gunung</NavLink>
            {user && <NavLink to="/riwayat" className={navClass}>Riwayat</NavLink>}
          </nav>

          {/* KANAN: Aksi Pengguna */}
          <div className="flex items-center gap-3 flex-shrink-0 z-10">
            {!user ? (
              <>
                <Link to="/login" className="btn-secondary text-base">Masuk</Link>
                <Link to="/register" className="btn-primary text-base">Daftar</Link>
              </>
            ) : (
              <>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="btn-secondary text-base flex items-center gap-2"
                  >
                    <LayoutDashboard size={18} /> Dasbor
                  </Link>
                )}
                <Link
                  to="/profil"
                  className="btn-secondary text-base flex items-center gap-2"
                >
                  <User size={18} /> {user.name.split(' ')[0]}
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-gray-500 hover:text-red-600 p-2 transition-colors cursor-pointer"
                  title="Keluar"
                >
                  <LogOut size={24} />
                </button>
              </>
            )}
          </div>

        </div>
      </header>

      {/* POP-UP MODAL LOGOUT BERHASIL */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full mx-4 shadow-2xl flex flex-col items-center text-center animate-[bounce_0.5s_ease-in-out]">
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
              <CheckCircle size={40} />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Logout Berhasil</h2>
            <p className="text-gray-500">
              Anda telah keluar dari akun. Sampai jumpa kembali di petualangan berikutnya!
            </p>
          </div>
        </div>
      )}
    </>
  );
}
import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard, User, CheckCircle, CalendarDays, CloudSun, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import logoImg from '../assets/images/logo.jpg';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false); // State untuk Modal
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
    `px-2.5 lg:px-3.5 py-2 rounded-lg text-sm lg:text-base font-bold transition-colors whitespace-nowrap ${
      isActive ? 'text-primary-700 bg-primary-50' : 'text-gray-700 hover:text-primary-600'
    }`;

  const mobileNavClass = ({ isActive }) =>
    `block px-4 py-2.5 rounded-xl text-base font-bold transition-colors ${
      isActive ? 'text-primary-700 bg-primary-50' : 'text-gray-700 hover:bg-gray-50'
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
        <div className="w-full px-4 md:px-8 h-20 flex items-center justify-between gap-4 relative">
          
          {/* KIRI: Logo */}
          <div className="flex items-center flex-shrink-0 z-10">
            <Link to="/" onClick={() => setMobileMenuOpen(false)}>
              <img src={logoImg} alt="Muncak Jateng" className="h-14 w-auto" />
            </Link>
          </div>

          {/* TENGAH: Menu Utama */}
          <nav className="hidden md:flex items-center justify-center gap-1 lg:gap-2 flex-1">
            <NavLink to="/" className={navClass} end>Beranda</NavLink>
            <NavLink to="/gunung" className={navClass}>Gunung</NavLink>
            <NavLink to="/kuota" className={navClass}>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={17} /> Info Kuota
              </span>
            </NavLink>
            <NavLink to="/cuaca" className={navClass}>
              <span className="inline-flex items-center gap-1.5">
                <CloudSun size={17} /> Info Cuaca
              </span>
            </NavLink>
            {user && <NavLink to="/riwayat" className={navClass}>Riwayat</NavLink>}
            <NavLink to="/artikel" className={navClass}>Artikel</NavLink>
          </nav>

          {/* KANAN: Aksi Pengguna */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0 z-10">
            {!user ? (
              <>
                <Link to="/login" className="btn-secondary text-sm sm:text-base">Masuk</Link>
                <Link to="/register" className="btn-primary text-sm sm:text-base">Daftar</Link>
              </>
            ) : (
              <>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="btn-secondary text-sm sm:text-base flex items-center gap-2"
                  >
                    <LayoutDashboard size={18} /> <span className="hidden sm:inline">Dasbor</span>
                  </Link>
                )}
                <Link
                  to="/profil"
                  className="btn-secondary text-sm sm:text-base flex items-center gap-2"
                >
                  <User size={18} /> {user.name.split(' ')[0]}
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-gray-500 hover:text-red-600 p-2 transition-colors cursor-pointer"
                  title="Keluar"
                >
                  <LogOut size={22} />
                </button>
              </>
            )}

            {/* Tombol Menu Mobile */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="md:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
              aria-label="Buka menu navigasi"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

        </div>

        {/* Menu Navigasi Mobile */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1 shadow-lg">
            <NavLink to="/" className={mobileNavClass} end onClick={() => setMobileMenuOpen(false)}>
              Beranda
            </NavLink>
            <NavLink to="/gunung" className={mobileNavClass} onClick={() => setMobileMenuOpen(false)}>
              Gunung
            </NavLink>
            <NavLink to="/kuota" className={mobileNavClass} onClick={() => setMobileMenuOpen(false)}>
              <span className="inline-flex items-center gap-2">
                <CalendarDays size={18} /> Info Kuota
              </span>
            </NavLink>
            <NavLink to="/cuaca" className={mobileNavClass} onClick={() => setMobileMenuOpen(false)}>
              <span className="inline-flex items-center gap-2">
                <CloudSun size={18} /> Info Cuaca
              </span>
            </NavLink>
            {user && (
              <NavLink to="/riwayat" className={mobileNavClass} onClick={() => setMobileMenuOpen(false)}>
                Riwayat
              </NavLink>
            )}
            <NavLink to="/artikel" className={mobileNavClass} onClick={() => setMobileMenuOpen(false)}>
              Artikel
            </NavLink>
          </div>
        )}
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
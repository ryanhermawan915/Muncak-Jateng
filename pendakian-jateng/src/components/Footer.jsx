import { Link } from 'react-router-dom';
import { 
  MapPin, Phone, Mail, Instagram, Youtube, Music2, MessageCircle, Globe
} from 'lucide-react';
import logoImg from '../assets/images/logo.jpg'; // Sesuaikan path logo kamu
import bcaLogo from '../assets/images/payments/bca.png';
import mandiriLogo from '../assets/images/payments/mandiri.png';
import bniLogo from '../assets/images/payments/bni.png';
import briLogo from '../assets/images/payments/bri.png';
import ovoLogo from '../assets/images/payments/ovo.jpg';
import gopayLogo from '../assets/images/payments/gopay.png';
import danaLogo from '../assets/images/payments/dana.webp';
import linkajaLogo from '../assets/images/payments/linkaja.png';

const footerPaymentLogos = [
  { name: 'BCA', logo: bcaLogo },
  { name: 'Mandiri', logo: mandiriLogo },
  { name: 'BNI', logo: bniLogo },
  { name: 'BRI', logo: briLogo },
  { name: 'OVO', logo: ovoLogo },
  { name: 'GoPay', logo: gopayLogo },
  { name: 'DANA', logo: danaLogo },
  { name: 'LinkAja', logo: linkajaLogo },
];

export default function Footer() {
  return (
    <footer className="relative bg-[#1b4a2c] text-white mt-16 pt-16 pb-8 overflow-hidden">
      {/* Ornamen Background Gelombang (SVG) */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
        <svg viewBox="0 0 1440 320" className="absolute bottom-0 w-full h-auto" preserveAspectRatio="none">
          <path fill="#ffffff" fillOpacity="1" d="M0,224L48,213.3C96,203,192,181,288,181.3C384,181,480,203,576,224C672,245,768,267,864,250.7C960,235,1056,181,1152,165.3C1248,149,1344,171,1392,181.3L1440,192L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
        </svg>
        <svg viewBox="0 0 1440 320" className="absolute bottom-10 w-full h-auto" preserveAspectRatio="none">
          <path fill="#ffffff" fillOpacity="1" d="M0,128L60,149.3C120,171,240,213,360,213.3C480,213,600,171,720,149.3C840,128,960,128,1080,144C1200,160,1320,192,1380,208L1440,224L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"></path>
        </svg>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 md:px-8 z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16">
          
          {/* Kolom 1: Logo & Info Kantor */}
          <div className="md:col-span-5 lg:col-span-4">
            <Link to="/" className="flex items-center gap-3 mb-6">
              <img src={logoImg} alt="Muncak Jateng" className="h-14 w-auto brightness-0 invert" />
            </Link>
            <p className="text-base text-gray-300 leading-relaxed mb-8">
              Membangun Ekosistem digital PENDAKIAN, tempat siapapun bisa MENDAKI di Jawa Tengah.
            </p>
            
            <div className="mb-6">
              <h4 className="font-bold text-xl text-white mb-3 flex items-center gap-2">
                Kantor
              </h4>
              <div className="flex items-start gap-3 text-base text-gray-300">
                <MapPin size={22} className="flex-shrink-0 mt-0.5" />
                <p>Jl. Siliwangi (Ringroad Utara),<br/> Jombor, Sleman, D.I. Yogyakarta 55285</p>
              </div>
            </div>
          </div>

          {/* Kolom 2: Sosial Media & Kontak */}
          <div className="md:col-span-3 lg:col-span-4">
            <h4 className="font-bold text-2xl text-white mb-6">Sosial Media & Kontak</h4>
            
            {/* Ikon Sosmed + WhatsApp */}
            <div className="flex flex-wrap gap-3 mb-8">
              <a href="#" className="w-12 h-12 rounded-full bg-white text-[#1b4a2c] flex items-center justify-center hover:bg-gray-200 hover:scale-110 transition-all" title="TikTok">
                <Music2 size={24} />
              </a>
              <a href="#" className="w-12 h-12 rounded-full bg-white text-[#1b4a2c] flex items-center justify-center hover:bg-gray-200 hover:scale-110 transition-all" title="Instagram">
                <Instagram size={24} />
              </a>
              <a href="#" className="w-12 h-12 rounded-full bg-white text-[#1b4a2c] flex items-center justify-center hover:bg-gray-200 hover:scale-110 transition-all" title="YouTube">
                <Youtube size={24} />
              </a>
              <a href="#" className="w-12 h-12 rounded-full bg-white text-[#1b4a2c] flex items-center justify-center hover:bg-gray-200 hover:scale-110 transition-all" title="Website">
                <Globe size={24} />
              </a>
              {/* Tombol WhatsApp dipindah ke sini */}
              <a 
                href="https://wa.me/6281234567890" 
                target="_blank" 
                rel="noreferrer"
                className="w-12 h-12 rounded-full bg-[#ffffff] text-[#1b4a2c] flex items-center justify-center hover:bg-gray-200 hover:scale-110 transition-all shadow-md"
                title="Hubungi via WhatsApp"
              >
                <MessageCircle size={24} />
              </a>
            </div>

            {/* Info Kontak */}
            <div className="space-y-4 text-base text-gray-300">
              <div className="flex items-center gap-3">
                <Phone size={20} /> <span>(024) 1234567</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={20} /> <span>info@muncakjateng.id</span>
              </div>
            </div>
          </div>

          {/* Kolom 3: Metode Pembayaran */}
          <div className="md:col-span-4">
            <h4 className="font-bold text-2xl text-white mb-6">Metode Pembayaran</h4>
            <p className="text-base text-gray-300 mb-4">Metode pembayaran yang tersedia:</p>
            <div className="flex flex-wrap gap-3">
              {footerPaymentLogos.map((item) => (
                <div
                  key={item.name}
                  title={item.name}
                  className="bg-white px-3 py-2 rounded-lg h-11 w-[84px] flex items-center justify-center shadow-sm hover:shadow-md transition-shadow"
                >
                  <img
                    src={item.logo}
                    alt={item.name}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bagian Bawah: Copyright */}
        <div className="mt-16 pt-8 border-t border-white/20 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-base text-gray-300 text-center md:text-left">
            © {new Date().getFullYear()} <span className="font-bold text-white">Muncak Jateng</span> | Muncak Jateng adalah merek dagang dari PT. Teknologi Pendakian Nusantara.
          </p>
          <div className="flex gap-4 text-base text-gray-300">
            <Link to="#" className="hover:text-white transition-colors">Syarat & Ketentuan</Link>
            <Link to="#" className="hover:text-white transition-colors">Kebijakan Privasi</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
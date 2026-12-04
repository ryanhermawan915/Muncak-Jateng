import { Link } from 'react-router-dom';
import {
  ArrowRight, Ticket, Map, Cloud, AlertTriangle, ShieldCheck, Users,
  Car, Package, Mountain as MountainIcon, Calendar, Tent, Utensils,
  Bot, Sparkles, Leaf, BookOpen, Trash2, HeartPulse, ClipboardList, Droplets
} from 'lucide-react';
import { mountains } from '../../data/dummyData';
import MountainCard from '../../components/MountainCard';
import bannerImg from '../../assets/images/banner.jpg';

const services = [
  { icon: Ticket, title: 'Booking Tiket', desc: 'Pesan tiket dengan mudah dan cepat' },
  { icon: Map, title: 'Peta Pendakian', desc: 'Jelajahi jalur dengan peta interaktif' },
  { icon: Cloud, title: 'Perkiraan Cuaca', desc: 'Pantau cuaca sebelum mendaki' },
  { icon: AlertTriangle, title: 'SOS Darurat', desc: 'Hubungi kami segera saat darurat' },
  { icon: ShieldCheck, title: 'Asuransi Pendaki', desc: 'Perlindungan ekstra perjalananmu' },
  { icon: Users, title: 'Porter & Guide', desc: 'Temukan porter dan guide profesional' },
  { icon: Car, title: 'Travel & Ojek', desc: 'Transportasi nyaman ke lokasi' },
  { icon: Package, title: 'Sewa Alat', desc: 'Perlengkapan pendakian lengkap' },
  { icon: MountainIcon, title: 'Privat & Open Trip', desc: 'Jelajahi gunung bersama komunitas' },
  { icon: Calendar, title: 'Event', desc: 'Ikuti event dan kegiatan pendakian' },
  { icon: Tent, title: 'Camping Ground', desc: 'Area camping aman dan nyaman' },
  { icon: Utensils, title: 'Eat & Stay', desc: 'Kuliner dan penginapan terdekat' },
];

// Data aturan pendakian dasar sesuai permintaan
const rules = [
  { icon: Leaf, title: 'Jaga Kebersihan', desc: 'Jangan meninggalkan sampah sembarangan di area pendakian.' },
  { icon: HeartPulse, title: 'Jaga Kesehatan', desc: 'Pastikan fisik prima dan bawa perlengkapan medis.' },
  { icon: ClipboardList, title: 'Pendaftaran Wajib', desc: 'Lakukan registrasi dan pemesanan tiket resmi.' },
  { icon: Trash2, title: 'Bawa Sampah Turun', desc: 'Bawa kembali seluruh sampahmu turun dari gunung.' },
];

const articles = [
  {
    title: 'Panduan Persiapan Pendakian untuk Pemula: Dasar dan Keamanan',
    date: '28 Oktober 2025',
    excerpt:
      'Naik gunung pertama kali bukan soal berani, tapi soal siap. Ini tujuh tahap persiapan yang paling sering dilewatkan pendaki baru.',
  },
  {
    title: '5 Gunung di Jawa Tengah yang Cocok untuk Pendaki Pemula',
    date: '21 Oktober 2025',
    excerpt:
      'Lima jalur di Jawa Tengah ini punya tanjakan bersahabat, akses mudah, dan pemandangan yang tetap layak diperjuangkan.',
  },
  {
    title: 'Daftar Perlengkapan Wajib untuk Pendakian Musim Hujan',
    date: '14 Oktober 2025',
    excerpt:
      'Musim hujan bukan alasan untuk batal mendaki, asalkan perlengkapanmu benar. Ini daftar yang wajib masuk carrier.',
  },
  {
    title: 'Mendaki Tanpa Jejak: Prinsip Leave No Trace di Gunung',
    date: '7 Oktober 2025',
    excerpt:
      'Gunung yang bersih bukan kebetulan, tapi hasil keputusan kecil ribuan pendaki. Ini tujuh prinsip yang bisa kamu mulai besok.',
  },
];

export default function Landing() {
  return (
    <div>
      {/* ===== HERO (FULL SCREEN) ===== */}
      <section className="relative bg-gray-900 text-white min-h-[calc(100vh-5rem)] flex items-center">
        <img
          src={bannerImg}
          alt="hero"
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        />
        <div className="relative w-full max-w-7xl mx-auto px-4 py-20 text-center z-10">
          <p className="text-sm md:text-base tracking-widest text-primary-400 font-bold uppercase mb-4">
            Super Apps Pendakian Indonesia
          </p>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold max-w-5xl mx-auto leading-tight">
            Mendaki Lebih Mudah, Aman, dan Terpercaya
          </h1>
          <p className="mt-6 text-lg md:text-xl text-gray-200 max-w-3xl mx-auto leading-relaxed">
            Pesan kuota pendakian gunung di Jawa Tengah dengan cepat, aman, dan terpercaya. Jelajahi setiap puncak dengan pengalaman terbaik.
          </p>
          <div className="mt-10 flex gap-4 justify-center flex-wrap">
            <Link to="/gunung" className="btn-primary text-lg px-8 py-4 flex items-center gap-2 shadow-lg">
              Jelajahi Gunung <ArrowRight size={22} />
            </Link>
            <Link
              to="/register"
              className="bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30 text-white font-bold text-lg px-8 py-4 rounded-lg transition-all shadow-lg"
            >
              Daftar Sekarang
            </Link>
          </div>
        </div>
      </section>

      {/* ===== ATURAN PENDAKIAN DASAR (Desain sesuai referensi) ===== */}
      <section className="bg-primary-800 py-20">
        <div className="max-w-7xl mx-auto px-4">
          {/* Header Section */}
          <div className="text-center mb-16">
            <p className="text-primary-300 font-medium text-lg mb-2">
              Pedoman Wajib
            </p>
            <h2 className="text-3xl md:text-5xl font-extrabold text-white uppercase tracking-tight">
              Aturan Pendakian Dasar
            </h2>
            <div className="flex items-center justify-center gap-4 mt-6">
              <div className="h-px w-16 md:w-32 bg-primary-600"></div>
              <p className="text-primary-100 font-medium">Demi keselamatan dan kelestarian alam</p>
              <div className="h-px w-16 md:w-32 bg-primary-600"></div>
            </div>
          </div>

          {/* Grid Kartu */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {rules.map((r, i) => (
              <div key={i} className="bg-white rounded-2xl p-8 flex flex-col items-center text-center shadow-lg hover:-translate-y-2 transition-transform duration-300">
                {/* Nomor */}
                <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-800 font-bold flex items-center justify-center self-start mb-6">
                  {i + 1}
                </div>
                
                {/* Ikon */}
                <r.icon size={56} className="text-primary-700 mb-4" strokeWidth={1.5} />
                
                {/* Teks */}
                <h3 className="text-xl font-bold text-gray-800 mb-3 leading-tight">
                  {r.title}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  {r.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== REKOMENDASI GUNUNG ===== */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-sm font-semibold text-primary-600 uppercase tracking-wide">Rekomendasi</p>
            <h2 className="text-3xl md:text-4xl font-bold mt-2">Tiket Pendakian Gunung</h2>
            <p className="text-gray-500 mt-2 text-lg">
              Nikmati keindahan alam Jawa Tengah, jelajahi setiap puncaknya!
            </p>
          </div>
          <Link
            to="/gunung"
            className="hidden md:flex text-primary-600 font-bold text-base items-center gap-1 hover:gap-2 transition-all"
          >
            Lihat Semua <ArrowRight size={18} />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {mountains.slice(0, 6).map((m) => (
            <MountainCard key={m.id} mountain={m} />
          ))}
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="card p-8 md:p-12 bg-gradient-to-r from-primary-700 to-primary-500 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
          <div>
            <div className="flex items-center gap-3">
              <Leaf size={28} />
              <h2 className="text-2xl md:text-3xl font-bold">Jaga Gunung, Jaga Masa Depan</h2>
            </div>
            <p className="text-base md:text-lg text-primary-50 mt-3 max-w-2xl">
              Muncak Jateng berkomitmen melestarikan hutan di area pendakian melalui aksi nyata.
            </p>
          </div>
          <Link
            to="/gunung"
            className="bg-white text-primary-700 font-bold text-lg px-8 py-4 rounded-lg hover:bg-primary-50 transition-colors whitespace-nowrap shadow-lg"
          >
            Mulai Pesan Tiket
          </Link>
        </div>
      </section>
    </div>
  );
}
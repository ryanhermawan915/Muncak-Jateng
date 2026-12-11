import { Link } from 'react-router-dom';
import {
  ArrowRight, Ticket, Map, Cloud, AlertTriangle, ShieldCheck, Users,
  Car, Package, Mountain as MountainIcon, Calendar, Tent, Utensils,
  Bot, Sparkles, Leaf, BookOpen, Trash2, HeartPulse, ClipboardList, Droplets,
  Clock, CalendarDays, Compass
} from 'lucide-react';
import { mountains } from '../../data/dummyData';
import { articles } from '../../data/articlesData';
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

export default function Landing() {
  const featuredArticle = articles.find((a) => a.featured) || articles[0];
  const otherArticles = articles.filter((a) => a.id !== featuredArticle.id).slice(0, 8);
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
          {mountains.slice(0, 9).map((m) => (
            <MountainCard key={m.id} mountain={m} />
          ))}
        </div>
      </section>

      {/* ===== ARTIKEL & PANDUAN PENDAKIAN ===== */}
      <section className="bg-gradient-to-b from-primary-50/70 via-white to-gray-50 py-20 border-y border-primary-100/70">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-100 text-primary-800 text-xs font-bold uppercase tracking-wider mb-3">
                <BookOpen size={14} /> Jurnal & Panduan
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900">
                Artikel Pendakian Pilihan
              </h2>
              <p className="text-gray-600 mt-2 text-lg max-w-2xl">
                Kisah perjalanan, tips keselamatan, dan panduan jalur terbaik sebelum melangkah menuju puncak Jawa Tengah.
              </p>
            </div>
            <Link
              to="/artikel"
              className="inline-flex items-center gap-2 text-primary-700 font-bold hover:text-primary-800 hover:gap-3 transition-all self-start md:self-auto"
            >
              Lihat Semua Artikel <ArrowRight size={18} />
            </Link>
          </div>

          {/* Featured Article Spotlight */}
          <Link
            to={`/artikel/${featuredArticle.slug}`}
            className="group block bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-2xl border border-gray-100 transition-all duration-300 mb-10"
          >
            <div className="grid lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[360px] lg:min-h-[430px] overflow-hidden">
                <img
                  src={featuredArticle.image}
                  alt={featuredArticle.title}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

                <div className="absolute top-5 left-5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 bg-amber-400 text-gray-950 text-xs font-extrabold uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-md">
                    <Sparkles size={13} /> Artikel Utama
                  </span>
                  <span className="bg-white/90 backdrop-blur-sm text-primary-800 text-xs font-bold px-3.5 py-1.5 rounded-full shadow">
                    {featuredArticle.category}
                  </span>
                </div>

                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <div className="inline-flex items-center gap-2 bg-black/45 backdrop-blur-md border border-white/20 text-xs sm:text-sm px-3.5 py-1.5 rounded-full">
                    <Compass size={14} className="text-amber-300 flex-shrink-0" />
                    <span className="truncate">{featuredArticle.relatedMountainName}</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between bg-white">
                <div>
                  <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-gray-500 mb-4">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays size={15} className="text-primary-600" />
                      {featuredArticle.date}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={15} className="text-primary-600" />
                      {featuredArticle.readTime}
                    </span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-snug group-hover:text-primary-700 transition-colors">
                    {featuredArticle.title}
                  </h3>

                  <p className="mt-4 text-gray-600 leading-relaxed text-base">
                    {featuredArticle.excerpt}
                  </p>

                  <div className="mt-5 space-y-2 border-l-2 border-primary-500 pl-4">
                    {featuredArticle.highlights.slice(0, 2).map((item, idx) => (
                      <p key={idx} className="text-sm text-gray-600 leading-snug">
                        • {item}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-5 border-t border-gray-100 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-gray-800">{featuredArticle.author.name}</p>
                    <p className="text-xs text-gray-500">{featuredArticle.author.role}</p>
                  </div>
                  <span className="inline-flex items-center gap-2 bg-primary-600 group-hover:bg-primary-700 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition-colors shadow-sm whitespace-nowrap">
                    Baca Artikel <ArrowRight size={16} />
                  </span>
                </div>
              </div>
            </div>
          </Link>

          {/* Grid Artikel Lainnya */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {otherArticles.map((article) => (
              <Link
                key={article.id}
                to={`/artikel/${article.slug}`}
                className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-primary-800 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
                    {article.category}
                  </span>
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-2.5">
                    <span>{article.date}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} /> {article.readTime}
                    </span>
                  </div>

                  <h3 className="font-bold text-gray-900 text-base leading-snug group-hover:text-primary-700 transition-colors line-clamp-2">
                    {article.title}
                  </h3>

                  <p className="mt-2.5 text-sm text-gray-600 leading-relaxed line-clamp-3 flex-1">
                    {article.excerpt}
                  </p>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-primary-700 font-bold text-sm">
                    <span>Baca Selengkapnya</span>
                    <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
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
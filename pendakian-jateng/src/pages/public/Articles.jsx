import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CalendarDays, Clock, Compass, Sparkles } from 'lucide-react';
import { articles } from '../../data/articlesData';
import SearchBar from '../../components/SearchBar';
import EmptyState from '../../components/EmptyState';

export default function Articles() {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(articles.map((a) => a.category)));
    return ['Semua', ...unique];
  }, []);

  const featuredArticle = articles.find((a) => a.featured) || articles[0];

  const filteredArticles = useMemo(() => {
    return articles.filter((article) => {
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.tags.some((t) => t.toLowerCase().includes(q));
      const matchCategory =
        selectedCategory === 'Semua' || article.category === selectedCategory;
      return matchQuery && matchCategory;
    });
  }, [query, selectedCategory]);

  const showFeaturedBanner = !query.trim() && selectedCategory === 'Semua';
  const gridArticles = showFeaturedBanner
    ? filteredArticles.filter((a) => a.id !== featuredArticle.id)
    : filteredArticles;

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header Editorial */}
      <section className="bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 text-white py-14 md:py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-primary-100 text-xs font-bold uppercase tracking-wider mb-4">
            <BookOpen size={14} /> Jurnal Pendakian Jawa Tengah
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight max-w-3xl">
            Artikel, Kisah Puncak & Panduan Mendaki
          </h1>
          <p className="mt-3 text-primary-100 text-base md:text-lg max-w-2xl leading-relaxed">
            Baca panduan rute, persiapan fisik, perlengkapan terbaik, dan cerita perjalanan dari gunung-gunung terindah di Jawa Tengah.
          </p>

          {/* Search & Filter */}
          <div className="mt-8 bg-white rounded-2xl p-4 shadow-xl text-gray-800 flex flex-col md:flex-row gap-4 md:items-center justify-between">
            <div className="flex-1">
              <SearchBar
                value={query}
                onChange={setQuery}
                placeholder="Cari artikel, gunung, atau topik (mis. Prau, pemula, hujan)..."
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-700 hover:bg-primary-50 hover:text-primary-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Featured Spotlight */}
        {showFeaturedBanner && (
          <Link
            to={`/artikel/${featuredArticle.slug}`}
            className="group block bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-2xl border border-gray-100 transition-all duration-300 mb-12"
          >
            <div className="grid lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[380px] overflow-hidden">
                <img
                  src={featuredArticle.image}
                  alt={featuredArticle.title}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute top-5 left-5 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 bg-amber-400 text-gray-950 text-xs font-extrabold uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow">
                    <Sparkles size={13} /> Artikel Utama
                  </span>
                  <span className="bg-white/90 text-primary-800 text-xs font-bold px-3.5 py-1.5 rounded-full shadow">
                    {featuredArticle.category}
                  </span>
                </div>
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <span className="inline-flex items-center gap-2 bg-black/50 backdrop-blur-md border border-white/20 text-xs sm:text-sm px-3.5 py-1.5 rounded-full">
                    <Compass size={14} className="text-amber-300" />
                    {featuredArticle.relatedMountainName}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-gray-500 mb-3">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays size={15} className="text-primary-600" />
                      {featuredArticle.date}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={15} className="text-primary-600" />
                      {featuredArticle.readTime}
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-snug group-hover:text-primary-700 transition-colors">
                    {featuredArticle.title}
                  </h2>
                  <p className="mt-4 text-gray-600 leading-relaxed">
                    {featuredArticle.excerpt}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {featuredArticle.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs bg-primary-50 text-primary-700 font-semibold px-2.5 py-1 rounded-lg"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-5 border-t border-gray-100 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-gray-800">{featuredArticle.author.name}</p>
                    <p className="text-xs text-gray-500">{featuredArticle.author.role}</p>
                  </div>
                  <span className="inline-flex items-center gap-2 bg-primary-600 group-hover:bg-primary-700 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition-colors">
                    Baca Artikel <ArrowRight size={16} />
                  </span>
                </div>
              </div>
            </div>
          </Link>
        )}

        {/* Daftar Artikel */}
        {gridArticles.length === 0 ? (
          <EmptyState message="Artikel yang kamu cari belum ditemukan. Coba kata kunci atau kategori lain." />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {gridArticles.map((article) => (
              <Link
                key={article.id}
                to={`/artikel/${article.slug}`}
                className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 bg-white/95 text-primary-800 text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                    {article.category}
                  </span>
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                    <span>{article.date}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} /> {article.readTime}
                    </span>
                  </div>
                  <h3 className="font-bold text-xl text-gray-900 leading-snug group-hover:text-primary-700 transition-colors">
                    {article.title}
                  </h3>
                  <p className="mt-3 text-sm text-gray-600 leading-relaxed flex-1">
                    {article.excerpt}
                  </p>
                  <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-500">{article.author.name}</span>
                    <span className="inline-flex items-center gap-1.5 text-primary-700 font-bold text-sm">
                      Baca <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

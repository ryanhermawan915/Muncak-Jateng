import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, Clock, Compass,
  Mountain, Quote, Share2, Check
} from 'lucide-react';
import { articles } from '../../data/articlesData';

export default function ArticleDetail() {
  const { slug } = useParams();
  const [copied, setCopied] = useState(false);

  const article = articles.find((a) => a.slug === slug);

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-800">Artikel Tidak Ditemukan</h1>
        <p className="text-gray-500 mt-2">
          Artikel yang kamu cari mungkin telah dipindahkan atau tautannya tidak sesuai.
        </p>
        <Link to="/artikel" className="btn-primary mt-6 inline-flex items-center gap-2">
          <ArrowLeft size={16} /> Kembali ke Daftar Artikel
        </Link>
      </div>
    );
  }

  const relatedArticles = articles.filter((a) => a.id !== article.id).slice(0, 3);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: article.title, text: article.subtitle, url });
        return;
      } catch {
        // Fallback ke salin tautan jika dibatalkan atau tidak didukung penuh
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-gray-50 pb-16">
      {/* Top Hero Banner */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 pt-8 pb-10">
          <Link
            to="/artikel"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-primary-700 transition-colors mb-6"
          >
            <ArrowLeft size={16} /> Kembali ke Semua Artikel
          </Link>

          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="bg-primary-100 text-primary-800 text-xs font-extrabold uppercase tracking-wider px-3.5 py-1.5 rounded-full">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm text-gray-500">
              <CalendarDays size={15} className="text-primary-600" /> {article.date}
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm text-gray-500">
              <Clock size={15} className="text-primary-600" /> {article.readTime}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight">
            {article.title}
          </h1>
          <p className="mt-4 text-lg md:text-xl text-gray-600 leading-relaxed">
            {article.subtitle}
          </p>

          {/* Author & Share Row */}
          <div className="mt-6 pt-6 border-t border-gray-100 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-primary-700 text-white font-bold flex items-center justify-center text-base">
                {article.author.name.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-gray-900 text-sm">{article.author.name}</p>
                <p className="text-xs text-gray-500">{article.author.role}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="btn-secondary text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check size={16} className="text-primary-600" /> Tautan Disalin
                </>
              ) : (
                <>
                  <Share2 size={16} /> Bagikan Artikel
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 mt-8">
        {/* Foto Utama Artikel */}
        <figure className="bg-white rounded-3xl overflow-hidden shadow-lg border border-gray-100">
          <img
            src={article.image}
            alt={article.title}
            className="w-full max-h-[540px] object-cover"
          />
          {article.imageCaption && (
            <figcaption className="px-6 py-3.5 text-xs sm:text-sm text-gray-500 bg-gray-50 border-t border-gray-100 flex items-center gap-2">
              <Compass size={15} className="text-primary-600 flex-shrink-0" />
              <span>{article.imageCaption}</span>
            </figcaption>
          )}
        </figure>

        <div className="grid lg:grid-cols-12 gap-8 mt-10">
          {/* Kolom Isi Artikel */}
          <article className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-gray-100 space-y-8">
            {/* Poin Ringkas */}
            <div className="bg-primary-50/80 border border-primary-100 rounded-2xl p-6">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-primary-800 mb-3">
                Poin Penting dalam Artikel Ini
              </h2>
              <ul className="space-y-2.5">
                {article.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-gray-700">
                    <CheckCircle2 size={18} className="text-primary-600 flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Bagian Konten */}
            {article.sections.map((section, idx) => (
              <section key={idx} className="space-y-4">
                <h2 className="text-2xl font-extrabold text-gray-900 leading-snug">
                  {section.heading}
                </h2>
                {section.paragraphs?.map((para, pIdx) => (
                  <p key={pIdx} className="text-gray-700 text-base sm:text-lg leading-relaxed">
                    {para}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="space-y-3 pt-1">
                    {section.bullets.map((bullet, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-start gap-3 bg-gray-50 rounded-xl p-4 border border-gray-100 text-gray-700 text-sm sm:text-base leading-relaxed"
                      >
                        <span className="w-6 h-6 rounded-full bg-primary-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                          {bIdx + 1}
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {/* Quote */}
            {article.quote && (
              <blockquote className="bg-gradient-to-r from-primary-800 to-primary-700 text-white rounded-2xl p-6 sm:p-8 shadow-md">
                <Quote size={28} className="text-primary-300 mb-3" />
                <p className="text-lg sm:text-xl font-semibold italic leading-relaxed">
                  &ldquo;{article.quote}&rdquo;
                </p>
              </blockquote>
            )}

            {/* Tags */}
            <div className="pt-6 border-t border-gray-100 flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs font-semibold bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </article>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            {article.relatedMountainId && (
              <div className="bg-gradient-to-br from-primary-700 to-primary-600 text-white rounded-3xl p-6 shadow-lg">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full mb-4">
                  <Mountain size={14} /> Siap Mendaki?
                </div>
                <h3 className="text-xl font-extrabold leading-snug">
                  {article.relatedMountainName}
                </h3>
                <p className="mt-2 text-sm text-primary-50 leading-relaxed">
                  Cek jadwal kuota tersedia, pilih jalur basecamp resmi, dan pesan tiket pendakianmu secara online.
                </p>
                <Link
                  to={`/gunung/${article.relatedMountainId}`}
                  className="mt-5 w-full bg-white text-primary-800 hover:bg-primary-50 font-bold text-sm py-3 px-4 rounded-xl inline-flex items-center justify-center gap-2 transition-colors shadow"
                >
                  Lihat Detail & Pesan Tiket <ArrowRight size={16} />
                </Link>
              </div>
            )}

            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
              <h3 className="font-extrabold text-lg text-gray-900 mb-4">Artikel Lainnya</h3>
              <div className="space-y-4">
                {relatedArticles.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/artikel/${rel.slug}`}
                    className="group flex gap-3.5 items-start"
                  >
                    <img
                      src={rel.image}
                      alt={rel.title}
                      className="w-20 h-16 rounded-xl object-cover flex-shrink-0 group-hover:opacity-90 transition-opacity"
                    />
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-primary-700">
                        {rel.category}
                      </span>
                      <h4 className="text-sm font-bold text-gray-800 group-hover:text-primary-700 transition-colors line-clamp-2 leading-snug">
                        {rel.title}
                      </h4>
                      <p className="text-xs text-gray-400 mt-1">{rel.readTime}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Mountain as MIcon, Calendar, Route as RouteIcon,
  CheckCircle, Clock, Compass, Droplets, Flag, Users, Sparkles
} from 'lucide-react';
import { mountains, trails, schedules as initSchedules } from '../../data/dummyData';
import { getStorage } from '../../utils/storage';
import { formatDate } from '../../utils/format';

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value);

export default function MountainDetail() {
  const { id } = useParams();
  const mountain = mountains.find((m) => m.id === id);

  if (!mountain) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500">Gunung tidak ditemukan.</p>
        <Link to="/gunung" className="btn-primary mt-4 inline-block">Kembali</Link>
      </div>
    );
  }

  const mountainTrails = trails.filter((t) => t.mountainId === id);
  const schedules = getStorage('schedules', initSchedules);

  const difficultyBadge = (diff) => {
    if (diff === 'Mudah') return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    if (diff === 'Sulit') return 'bg-red-50 text-red-700 border border-red-200';
    return 'bg-amber-50 text-amber-700 border border-amber-200';
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <Link to="/gunung" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600 mb-4">
        <ArrowLeft size={16} /> Kembali ke katalog
      </Link>

      <div className="card overflow-hidden">
        <img src={mountain.image} alt={mountain.name} className="w-full h-64 md:h-80 object-cover" />
        <div className="p-6">
          <h1 className="text-3xl font-bold">{mountain.name}</h1>
          <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600">
            <span className="flex items-center gap-1"><MapPin size={16} /> {mountain.location}</span>
            <span className="flex items-center gap-1"><MIcon size={16} /> {mountain.height} mdpl</span>
            <span className="flex items-center gap-1"><CheckCircle size={16} /> Kesulitan: {mountain.difficulty}</span>
          </div>
          <p className="mt-4 text-gray-700 leading-relaxed">{mountain.description}</p>

          <div className="grid md:grid-cols-2 gap-6 mt-6">
            <div>
              <h3 className="font-semibold mb-2">Fasilitas</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                {mountain.facilities.map((f, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <CheckCircle size={14} className="text-primary-600" /> {f}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Peraturan Pendakian</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                {mountain.rules.map((r, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-red-500 mt-0.5">•</span> {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Jalur */}
      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <RouteIcon size={20} className="text-primary-600" /> Jalur Pendakian ({mountainTrails.length} Jalur Resmi)
          </h2>
          <Link to="/cuaca" className="text-sm font-semibold text-primary-700 hover:underline">
            Cek Info Cuaca BMKG →
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {mountainTrails.map((t) => (
            <div
              key={t.id}
              className="card p-5 border border-gray-200 shadow-sm hover:shadow-md hover:border-primary-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{t.name}</h3>
                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                      <MapPin size={14} className="text-primary-600" /> Basecamp: {t.basecamp}
                    </p>
                  </div>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${difficultyBadge(t.difficulty)}`}>
                    {t.difficulty}
                  </span>
                </div>

                {t.description && (
                  <p className="mt-3 text-sm text-gray-600 leading-relaxed">
                    {t.description}
                  </p>
                )}

                {/* Statistik Jalur */}
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5 bg-gray-50 rounded-xl p-3 border border-gray-100 text-xs">
                  <div className="flex items-center gap-1.5 text-gray-700">
                    <Clock size={14} className="text-primary-600 flex-shrink-0" />
                    <div>
                      <p className="text-[10px] text-gray-400">Estimasi</p>
                      <p className="font-semibold">{t.duration}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-700">
                    <Compass size={14} className="text-primary-600 flex-shrink-0" />
                    <div>
                      <p className="text-[10px] text-gray-400">Jarak Tempuh</p>
                      <p className="font-semibold">{t.distance || '-'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-700">
                    <MIcon size={14} className="text-primary-600 flex-shrink-0" />
                    <div>
                      <p className="text-[10px] text-gray-400">Elevasi Awal</p>
                      <p className="font-semibold">{t.elevationStart || '-'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-700">
                    <Flag size={14} className="text-primary-600 flex-shrink-0" />
                    <div>
                      <p className="text-[10px] text-gray-400">Jumlah Pos</p>
                      <p className="font-semibold">{t.postsCount ? `${t.postsCount} Pos` : '-'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-700">
                    <Users size={14} className="text-primary-600 flex-shrink-0" />
                    <div>
                      <p className="text-[10px] text-gray-400">Kuota/Hari</p>
                      <p className="font-semibold">{t.quota} orang</p>
                    </div>
                  </div>
                </div>

                {/* Medan & Sumber Air */}
                <div className="mt-3 space-y-1.5 text-xs text-gray-600">
                  {t.terrain && (
                    <p>
                      <span className="font-semibold text-gray-800">Karakter Medan:</span> {t.terrain}
                    </p>
                  )}
                  {t.waterSource && (
                    <p className="flex items-start gap-1.5">
                      <Droplets size={14} className="text-sky-600 flex-shrink-0 mt-0.5" />
                      <span>
                        <span className="font-semibold text-gray-800">Sumber Air:</span> {t.waterSource}
                      </span>
                    </p>
                  )}
                </div>

                {/* Highlights */}
                {t.highlights?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {t.highlights.map((h, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold bg-primary-50 text-primary-700 px-2.5 py-1 rounded-full"
                      >
                        <Sparkles size={11} /> {h}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                {/* INFO HARGA */}
                <div className="mt-4 flex gap-6 border-t pt-3">
                  <div>
                    <p className="text-xs text-gray-500">Tektok</p>
                    <p className="font-bold text-primary-700">{formatRupiah(mountain.price?.tektok || 0)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Camp</p>
                    <p className="font-bold text-primary-700">{formatRupiah(mountain.price?.camp || 0)}</p>
                  </div>
                </div>

                <Link
                  to={`/pesan/${mountain.id}/${t.id}`}
                  className="btn-primary mt-4 w-full text-center block text-sm py-2.5"
                >
                  Pesan Jalur Ini
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Jadwal */}
      <section className="mt-8">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Calendar size={20} /> Jadwal & Kuota Tersedia
        </h2>
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Jalur</th>
                <th className="px-4 py-3">Kuota</th>
                <th className="px-4 py-3">Terpakai</th>
                <th className="px-4 py-3">Sisa</th>
              </tr>
            </thead>
            <tbody>
              {schedules
                .filter((s) => mountainTrails.some((t) => t.id === s.trailId))
                .map((s) => {
                  const trail = trails.find((t) => t.id === s.trailId);
                  const sisa = s.quota - s.used;
                  return (
                    <tr key={s.id} className="border-t">
                      <td className="px-4 py-3">{formatDate(s.date)}</td>
                      <td className="px-4 py-3">{trail?.name ?? '-'}</td>
                      <td className="px-4 py-3">{s.quota}</td>
                      <td className="px-4 py-3">{s.used}</td>
                      <td className="px-4 py-3">
                        <span className={`font-semibold ${sisa > 0 ? 'text-primary-600' : 'text-red-600'}`}>
                          {sisa}
                        </span>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
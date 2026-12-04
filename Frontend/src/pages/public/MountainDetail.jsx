import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Mountain as MIcon, Calendar, Route as RouteIcon, CheckCircle } from 'lucide-react';
import { mountains, trails, schedules } from '../../data/dummyData';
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
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <RouteIcon size={20} /> Jalur Pendakian
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {mountainTrails.map((t) => (
            <div key={t.id} className="card p-4 border border-gray-100 shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold">{t.name}</h3>
                  <p className="text-sm text-gray-500">Basecamp: {t.basecamp}</p>
                </div>
                <span className="text-xs bg-primary-50 text-primary-700 px-2 py-1 rounded">{t.difficulty}</span>
              </div>
              <div className="mt-2 text-sm text-gray-600">
                Estimasi: {t.duration} • Kuota/hari: {t.quota}
              </div>

              {/* INFO HARGA */}
              <div className="mt-4 flex gap-4 border-t pt-3">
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
                className="btn-primary mt-4 w-full text-center block text-sm py-2"
              >
                Pesan Jalur Ini
              </Link>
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
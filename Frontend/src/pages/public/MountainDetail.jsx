
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Mountain as MIcon,
  Calendar,
  Route as RouteIcon,
  CheckCircle,
  Clock,
  Compass,
  Droplets,
  Flag,
  Users,
} from 'lucide-react';
import { mountainAPI, trailAPI } from '../../services/api';

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function MountainDetail() {
  const { id } = useParams();

  const [mountain, setMountain] = useState(null);
  const [mountainTrails, setMountainTrails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        setError('');

        const [mountainResult, trailResult] = await Promise.all([
          mountainAPI.getById(id),
          trailAPI.getAll(),
        ]);

        setMountain(mountainResult.data);

        const filteredTrails = (trailResult.data || []).filter(
          (trail) => Number(trail.mountain_id) === Number(id)
        );

        setMountainTrails(filteredTrails);
      } catch (err) {
        setError(err.message || 'Gagal mengambil detail gunung.');
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [id]);

  const difficultyBadge = (diff) => {
    if (diff === 'Mudah') {
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    }

    if (diff === 'Sulit') {
      return 'bg-red-50 text-red-700 border border-red-200';
    }

    return 'bg-amber-50 text-amber-700 border border-amber-200';
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-gray-500">
        Memuat detail gunung...
      </div>
    );
  }

  if (error || !mountain) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500">
          {error || 'Gunung tidak ditemukan.'}
        </p>
        <Link to="/gunung" className="btn-primary mt-4 inline-block">
          Kembali ke katalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <Link
        to="/gunung"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600 mb-4"
      >
        <ArrowLeft size={16} /> Kembali ke katalog
      </Link>

      {/* INFORMASI GUNUNG */}
      <div className="card overflow-hidden">
        {mountain.image ? (
          <img
            src={mountain.image}
            alt={mountain.name}
            className="w-full h-64 md:h-80 object-cover"
          />
        ) : (
          <div className="w-full h-64 md:h-80 bg-gray-100 flex items-center justify-center">
            <MIcon size={64} className="text-gray-300" />
          </div>
        )}

        <div className="p-6">
          <h1 className="text-3xl font-bold">{mountain.name}</h1>

          <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600">
            <span className="flex items-center gap-1">
              <MapPin size={16} />
              {mountain.location}
            </span>

            <span className="flex items-center gap-1">
              <MIcon size={16} />
              {mountain.height ?? '-'} mdpl
            </span>

            <span className="flex items-center gap-1">
              <CheckCircle size={16} />
              Kesulitan: {mountain.difficulty || '-'}
            </span>
          </div>

          <p className="mt-4 text-gray-700 leading-relaxed">
            {mountain.description || 'Belum ada deskripsi gunung.'}
          </p>

          <div className="grid md:grid-cols-2 gap-6 mt-6">
            <div>
              <h3 className="font-semibold mb-2">Informasi Gunung</h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>Provinsi: {mountain.province || '-'}</li>
                <li>Tingkat Risiko: {mountain.risk_level || '-'}</li>
                <li>Grade: {mountain.grade || '-'}</li>
                <li>
                  Status:
                  {mountain.status === 'open' ? ' Buka' : ' Tutup'}
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Informasi Tambahan</h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>
                  Pos Perizinan: {mountain.permit_posts ?? '-'}
                </li>
                <li>
                  Harga Tektok: {formatRupiah(mountain.tektok_price)}
                </li>
                <li>
                  Harga Camp: {formatRupiah(mountain.camp_price)}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* JALUR PENDAKIAN */}
      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <RouteIcon size={20} className="text-primary-600" />
            Jalur Pendakian ({mountainTrails.length} Jalur)
          </h2>

          <Link
            to="/cuaca"
            className="text-sm font-semibold text-primary-700 hover:underline"
          >
            Cek Info Cuaca BMKG →
          </Link>
        </div>

        {mountainTrails.length === 0 ? (
          <div className="card p-6 text-center text-gray-500">
            Belum ada jalur pendakian yang tersedia untuk gunung ini.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {mountainTrails.map((t) => (
              <div
                key={t.id}
                className="card p-5 border border-gray-200 shadow-sm hover:shadow-md hover:border-primary-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">
                        {t.name}
                      </h3>

                      <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                        <MapPin size={14} className="text-primary-600" />
                        Basecamp: {t.basecamp || '-'}
                      </p>
                    </div>

                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${difficultyBadge(t.difficulty)}`}
                    >
                      {t.difficulty || '-'}
                    </span>
                  </div>

                  {t.description && (
                    <p className="mt-3 text-sm text-gray-600 leading-relaxed">
                      {t.description}
                    </p>
                  )}

                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5 bg-gray-50 rounded-xl p-3 border border-gray-100 text-xs">
                    <div className="flex items-center gap-1.5 text-gray-700">
                      <Clock size={14} className="text-primary-600 flex-shrink-0" />
                      <div>
                        <p className="text-[10px] text-gray-400">Estimasi</p>
                        <p className="font-semibold">{t.duration || '-'}</p>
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
                        <p className="font-semibold">
                          {t.elevation_start ?? '-'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-gray-700">
                      <Flag size={14} className="text-primary-600 flex-shrink-0" />
                      <div>
                        <p className="text-[10px] text-gray-400">Jumlah Pos</p>
                        <p className="font-semibold">
                          {t.posts_count ?? '-'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-gray-700">
                      <Users size={14} className="text-primary-600 flex-shrink-0" />
                      <div>
                        <p className="text-[10px] text-gray-400">Kuota/Hari</p>
                        <p className="font-semibold">
                          {t.quota ?? '-'} orang
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-gray-600">
                    {t.terrain && (
                      <p>
                        <span className="font-semibold text-gray-800">
                          Karakter Medan:
                        </span>{' '}
                        {t.terrain}
                      </p>
                    )}

                    {t.water_source && (
                      <p className="flex items-start gap-1.5">
                        <Droplets
                          size={14}
                          className="text-sky-600 flex-shrink-0 mt-0.5"
                        />
                        <span>
                          <span className="font-semibold text-gray-800">
                            Sumber Air:
                          </span>{' '}
                          {t.water_source}
                        </span>
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <div className="mt-4 flex gap-6 border-t pt-3">
                    <div>
                      <p className="text-xs text-gray-500">Tektok</p>
                      <p className="font-bold text-primary-700">
                        {formatRupiah(mountain.tektok_price)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Camp</p>
                      <p className="font-bold text-primary-700">
                        {formatRupiah(mountain.camp_price)}
                      </p>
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
        )}
      </section>

      {/* JADWAL */}
      <section className="mt-8">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Calendar size={20} />
          Jadwal & Kuota Tersedia
        </h2>

        <div className="card p-6 text-center text-gray-500">
          Informasi jadwal pendakian belum tersedia dari API.
        </div>
      </section>
    </div>
  );
}

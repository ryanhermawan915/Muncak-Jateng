
import { useEffect, useMemo, useState } from 'react';
import { mountainAPI } from '../../services/api';
import MountainCard from '../../components/MountainCard';
import SearchBar from '../../components/SearchBar';
import EmptyState from '../../components/EmptyState';

export default function Mountains() {
  const [mountains, setMountains] = useState([]);
  const [q, setQ] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMountains = async () => {
      try {
        setError('');
        const result = await mountainAPI.getAll();
        setMountains(result.data || []);
      } catch (err) {
        setError(err.message || 'Gagal mengambil data gunung.');
      } finally {
        setLoading(false);
      }
    };

    fetchMountains();
  }, []);

  const filtered = useMemo(() => {
    return mountains.filter((m) => {
      const matchQ =
        (m.name || '').toLowerCase().includes(q.toLowerCase()) ||
        (m.location || '').toLowerCase().includes(q.toLowerCase());

      const matchD = !difficulty || m.difficulty === difficulty;

      return matchQ && matchD;
    });
  }, [mountains, q, difficulty]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold">
        Katalog Gunung Jawa Tengah
      </h1>

      <p className="text-gray-500 mt-1">
        Temukan gunung yang ingin kamu daki.
      </p>

      <div className="mt-6 grid md:grid-cols-[1fr_auto] gap-3">
        <SearchBar
          value={q}
          onChange={setQ}
          placeholder="Cari gunung atau lokasi..."
        />

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="input-field md:w-48"
        >
          <option value="">Semua Kesulitan</option>
          <option value="Mudah">Mudah</option>
          <option value="Sedang">Sedang</option>
          <option value="Sulit">Sulit</option>
        </select>
      </div>

      {loading ? (
        <p className="text-center py-10 text-gray-500">
          Memuat data gunung...
        </p>
      ) : error ? (
        <p className="text-center py-10 text-red-600">
          {error}
        </p>
      ) : filtered.length === 0 ? (
        <EmptyState message="Tidak ada gunung yang cocok." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {filtered.map((m) => (
            <MountainCard key={m.id} mountain={m} />
          ))}
        </div>
      )}
    </div>
  );
}

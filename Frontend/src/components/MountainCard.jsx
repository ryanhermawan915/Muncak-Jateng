import { Link } from 'react-router-dom';
import { MapPin, Mountain as MountainIcon, Cloud, ShieldAlert, Award, Flag } from 'lucide-react';
import { formatRupiah } from '../utils/format';

export default function MountainCard({ mountain }) {
  return (
    <div className="card hover:shadow-lg transition-shadow flex flex-col">
      {/* Gambar + badge */}
      <div className="relative">
        <img
          src={mountain.image}
          alt={mountain.name}
          className="w-full h-44 object-cover"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="text-xs bg-white/90 text-gray-700 px-2 py-1 rounded font-semibold">
            {mountain.province}
          </span>
          <span
            className={`text-xs px-2 py-1 rounded font-semibold ${
              mountain.status === 'Buka'
                ? 'bg-primary-600 text-white'
                : 'bg-red-600 text-white'
            }`}
          >
            Gunung {mountain.status}
          </span>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-lg">{mountain.name}</h3>
        <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
          <MapPin size={14} /> {mountain.location}
        </div>

        {/* Info pendakian */}
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-gray-700">
          <span className="flex items-center gap-1">
            <MountainIcon size={14} className="text-primary-600" /> {mountain.height} mdpl
          </span>
          <span className="flex items-center gap-1">
            <ShieldAlert size={14} className="text-orange-500" /> {mountain.riskLevel}
          </span>
          <span className="flex items-center gap-1">
            <Award size={14} className="text-blue-500" /> {mountain.grade || '-'}
          </span>
          <span className="flex items-center gap-1">
            <Cloud size={14} className="text-gray-500" /> {mountain.weather}
          </span>
          <span className="flex items-center gap-1">
            <Flag size={14} className="text-purple-500" /> {mountain.permitPosts} Pos
          </span>
          <span className="text-xs bg-primary-50 text-primary-700 px-2 py-1 rounded w-fit">
            {mountain.difficulty}
          </span>
        </div>

        {/* Harga + tombol */}
        <div className="mt-4 pt-3 border-t flex items-center justify-between">
          <div className="flex gap-4">
            <div>
              <p className="text-xs text-gray-500">Tektok</p>
              <p className="font-bold text-primary-700">
                {formatRupiah(mountain.price?.tektok ?? 0)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Camp</p>
              <p className="font-bold text-primary-700">
                {formatRupiah(mountain.price?.camp ?? 0)}
              </p>
            </div>
          </div>
          <Link
            to={`/gunung/${mountain.id}`}
            className="btn-primary text-sm"
          >
            Pesan Tiket
          </Link>
        </div>
      </div>
    </div>
  );
}
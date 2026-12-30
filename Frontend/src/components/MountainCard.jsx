
import { Link } from 'react-router-dom';
import {
  MapPin,
  Mountain as MountainIcon,
  ShieldAlert,
  Award,
  Flag,
} from 'lucide-react';
import { formatRupiah } from '../utils/format';

export default function MountainCard({ mountain }) {
  const statusBuka = mountain.status === 'open';

  return (
    <div className="card hover:shadow-lg transition-shadow flex flex-col">
      <div className="relative">
        <img
          src={mountain.image || '/images/mountain-placeholder.jpg'}
          alt={mountain.name}
          className="w-full h-44 object-cover"
          onError={(e) => {
            e.currentTarget.src =
              'https://placehold.co/600x400?text=Foto+Gunung';
          }}
        />

        <div className="absolute top-3 left-3 flex gap-2">
          <span className="text-xs bg-white/90 text-gray-700 px-2 py-1 rounded font-semibold">
            {mountain.province || '-'}
          </span>

          <span
            className={`text-xs px-2 py-1 rounded font-semibold ${
              statusBuka
                ? 'bg-primary-600 text-white'
                : 'bg-red-600 text-white'
            }`}
          >
            Gunung {statusBuka ? 'Buka' : 'Tutup'}
          </span>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-lg">{mountain.name}</h3>

        <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
          <MapPin size={14} />
          {mountain.location}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-gray-700">
          <span className="flex items-center gap-1">
            <MountainIcon size={14} className="text-primary-600" />
            {mountain.height ?? '-'} mdpl
          </span>

          <span className="flex items-center gap-1">
            <ShieldAlert size={14} className="text-orange-500" />
            {mountain.risk_level || '-'}
          </span>

          <span className="flex items-center gap-1">
            <Award size={14} className="text-blue-500" />
            {mountain.grade || '-'}
          </span>

          <span className="flex items-center gap-1">
            <Flag size={14} className="text-purple-500" />
            {mountain.permit_posts ?? '-'} Pos
          </span>

          <span className="text-xs bg-primary-50 text-primary-700 px-2 py-1 rounded w-fit">
            {mountain.difficulty || '-'}
          </span>
        </div>

        <div className="mt-4 pt-3 border-t flex items-center justify-between">
          <div className="flex gap-4">
            <div>
              <p className="text-xs text-gray-500">Tektok</p>
              <p className="font-bold text-primary-700">
                {formatRupiah(mountain.tektok_price ?? 0)}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Camp</p>
              <p className="font-bold text-primary-700">
                {formatRupiah(mountain.camp_price ?? 0)}
              </p>
            </div>
          </div>

          <Link
            to={`/gunung/${mountain.id}`}
            className="btn-primary text-sm"
          >
            Lihat Detail
          </Link>
        </div>
      </div>
    </div>
  );
}

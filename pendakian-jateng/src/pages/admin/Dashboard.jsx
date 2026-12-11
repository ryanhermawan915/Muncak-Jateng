import { Mountain, Route, Calendar, Ticket, Users } from 'lucide-react';
import StatCard from '../../components/StatCard';
import { mountains, trails, schedules } from '../../data/dummyData';
import { getStorage } from '../../utils/storage';

export default function Dashboard() {
  const bookings = getStorage('bookings', []);
  const users = getStorage('users', []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard Statistik</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard title="Gunung" value={mountains.length} icon={Mountain} color="primary" />
        <StatCard title="Jalur" value={trails.length} icon={Route} color="blue" />
        <StatCard title="Jadwal" value={schedules.length} icon={Calendar} color="purple" />
        <StatCard title="Pemesanan" value={bookings.length} icon={Ticket} color="orange" />
        <StatCard title="Pengguna" value={users.length || 2} icon={Users} color="blue" />
      </div>

      <div className="mt-8 card p-6">
        <h2 className="font-semibold mb-4">Pemesanan Terbaru</h2>
        {bookings.length === 0 ? (
          <p className="text-sm text-gray-500">Belum ada pemesanan.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left">
                <tr>
                  <th className="px-3 py-2">Pemesan</th>
                  <th className="px-3 py-2">Gunung</th>
                  <th className="px-3 py-2">Jalur</th>
                  <th className="px-3 py-2">Pendaki</th>
                  <th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.slice(0, 5).map((b) => (
                  <tr key={b.id} className="border-t">
                    <td className="px-3 py-2">{b.userName || '-'}</td>
                    <td className="px-3 py-2">{b.mountainName}</td>
                    <td className="px-3 py-2">{b.trailName}</td>
                    <td className="px-3 py-2">{b.hikers}</td>
                    <td className="px-3 py-2">{b.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
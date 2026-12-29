import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getStorage } from '../../utils/storage';
import { formatDate, formatRupiah } from '../../utils/format';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';

export default function MyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState(
    getStorage('bookings', []).filter((b) => b.userId === user.id)
  );
  const [cancelTarget, setCancelTarget] = useState(null);

  const handleCancel = () => {
    const all = getStorage('bookings', []);
    const updated = all.map((b) =>
      b.id === cancelTarget.id ? { ...b, status: 'cancelled' } : b
    );
    // Return quota
    const schedules = getStorage('schedules', []);
    const sIdx = schedules.findIndex((s) => s.id === cancelTarget.scheduleId);
    if (sIdx !== -1) {
      schedules[sIdx].used = Math.max(0, schedules[sIdx].used - cancelTarget.hikers);
      localStorage.setItem('schedules', JSON.stringify(schedules));
    }
    localStorage.setItem('bookings', JSON.stringify(updated));
    setBookings(updated.filter((b) => b.userId === user.id));
    setCancelTarget(null);
  };

  if (bookings.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-4">Riwayat Pemesanan</h1>
        <EmptyState
          message="Belum ada pemesanan."
          action={<Link to="/gunung" className="btn-primary">Mulai Pesan</Link>}
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">Riwayat Pemesanan</h1>
      <div className="space-y-3">
        {bookings.map((b) => (
          <div key={b.id} className="card p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold">{b.mountainName} — {b.trailName}</h3>
              <p className="text-sm text-gray-500">
                {formatDate(b.date)} • {b.hikers} pendaki • {formatRupiah(b.totalPrice)}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Asuransi Kecelakaan Alam:{' '}
                {b.useInsurance
                  ? `Aktif (+${formatRupiah(b.insuranceFee || 0)})`
                  : 'Tidak menggunakan asuransi'}
                {b.paymentMethod ? ` • Pembayaran: ${b.paymentMethod}` : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-xs px-2.5 py-1 rounded font-semibold ${
                b.status === 'confirmed' ? 'bg-primary-50 text-primary-700' :
                b.status === 'cancelled' ? 'bg-red-50 text-red-700' : 'bg-yellow-50 text-yellow-700'
              }`}>
                {b.status === 'confirmed' ? 'Dikonfirmasi' : b.status === 'cancelled' ? 'Dibatalkan' : b.status}
              </span>
              {b.status === 'confirmed' && (
                <>
                  <Link
                    to={`/tiket/${b.id}`}
                    className="btn-primary text-sm inline-flex items-center gap-1.5"
                  >
                    <Printer size={15} /> Cetak Bukti
                  </Link>
                  <button onClick={() => setCancelTarget(b)} className="btn-danger text-sm cursor-pointer">
                    Batalkan
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        title="Batalkan Pemesanan"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setCancelTarget(null)}>Tutup</button>
            <button className="btn-danger" onClick={handleCancel}>Ya, Batalkan</button>
          </>
        }
      >
        <p className="text-sm text-gray-600">
          Yakin ingin membatalkan pemesanan {cancelTarget?.mountainName}? Kuota akan dikembalikan.
        </p>
      </Modal>
    </div>
  );
}
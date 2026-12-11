import { useState } from 'react';
import { getStorage, setStorage } from '../../utils/storage';
import { formatDate, formatRupiah } from '../../utils/format';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';

export default function ManageBookings() {
  const [list, setList] = useState(getStorage('bookings', []));
  const [target, setTarget] = useState(null);
  const [newStatus, setNewStatus] = useState('confirmed');

  const handleUpdate = () => {
    const updated = list.map((b) => (b.id === target.id ? { ...b, status: newStatus } : b));
    setStorage('bookings', updated);
    setList(updated);
    setTarget(null);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Manajemen Pemesanan</h1>

      {list.length === 0 ? (
        <EmptyState message="Belum ada pemesanan." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left">
              <tr>
                <th className="px-4 py-3">Pemesan</th>
                <th className="px-4 py-3">Gunung</th>
                <th className="px-4 py-3">Jalur</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Pendaki</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {list.map((b) => (
                <tr key={b.id} className="border-t">
                  <td className="px-4 py-3">{b.userName || '-'}</td>
                  <td className="px-4 py-3">{b.mountainName}</td>
                  <td className="px-4 py-3">{b.trailName}</td>
                  <td className="px-4 py-3">{formatDate(b.date)}</td>
                  <td className="px-4 py-3">{b.hikers}</td>
                  <td className="px-4 py-3">{formatRupiah(b.totalPrice)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded font-semibold ${
                      b.status === 'confirmed' ? 'bg-primary-50 text-primary-700' : 'bg-red-50 text-red-700'
                    }`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button className="text-sm text-blue-600 font-semibold"
                      onClick={() => { setTarget(b); setNewStatus(b.status); }}>
                      Ubah Status
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!target} onClose={() => setTarget(null)} title="Ubah Status Pemesanan"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setTarget(null)}>Batal</button>
            <button className="btn-primary" onClick={handleUpdate}>Simpan</button>
          </>
        }>
        <label className="label-field">Status Baru</label>
        <select className="input-field" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
          <option value="confirmed">confirmed</option>
          <option value="cancelled">cancelled</option>
          <option value="pending">pending</option>
        </select>
      </Modal>
    </div>
  );
}
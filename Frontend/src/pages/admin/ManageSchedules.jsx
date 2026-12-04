import { useState } from 'react';
import { Plus, Trash2, Pencil } from 'lucide-react';
import { schedules as initData, trails } from '../../data/dummyData';
import { getStorage, setStorage } from '../../utils/storage';
import Modal from '../../components/Modal';
import { formatDate } from '../../utils/format';

const empty = { trailId: trails[0].id, date: '', quota: 50, used: 0 };

export default function ManageSchedules() {
  const [list, setList] = useState(getStorage('schedules', initData));
  const [modal, setModal] = useState({ open: false, data: empty });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const save = (e) => {
    e.preventDefault();
    const payload = { ...modal.data, quota: Number(modal.data.quota), used: Number(modal.data.used) };
    let updated;
    if (payload.id) updated = list.map((s) => (s.id === payload.id ? payload : s));
    else updated = [{ ...payload, id: 's' + Date.now() }, ...list];
    setStorage('schedules', updated);
    setList(updated);
    setModal({ open: false, data: empty });
  };

  const remove = () => {
    const updated = list.filter((s) => s.id !== deleteTarget.id);
    setStorage('schedules', updated);
    setList(updated);
    setDeleteTarget(null);
  };

  const getTrail = (id) => trails.find((t) => t.id === id)?.name || '-';

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Manajemen Jadwal & Kuota</h1>
        <button className="btn-primary flex items-center gap-2" onClick={() => setModal({ open: true, data: empty })}>
          <Plus size={18} /> Tambah
        </button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-4 py-3">Jalur</th>
              <th className="px-4 py-3">Kuota</th>
              <th className="px-4 py-3">Terpakai</th>
              <th className="px-4 py-3">Sisa</th>
              <th className="px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.id} className="border-t">
                <td className="px-4 py-3">{s.date ? formatDate(s.date) : '-'}</td>
                <td className="px-4 py-3">{getTrail(s.trailId)}</td>
                <td className="px-4 py-3">{s.quota}</td>
                <td className="px-4 py-3">{s.used}</td>
                <td className="px-4 py-3 font-semibold">{s.quota - s.used}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" onClick={() => setModal({ open: true, data: s })}>
                    <Pencil size={16} />
                  </button>
                  <button className="p-1.5 text-red-600 hover:bg-red-50 rounded" onClick={() => setDeleteTarget(s)}>
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modal.open} onClose={() => setModal({ open: false, data: empty })}
        title={modal.data.id ? 'Edit Jadwal' : 'Tambah Jadwal'}
        footer={
          <>
            <button className="btn-secondary" onClick={() => setModal({ open: false, data: empty })}>Batal</button>
            <button className="btn-primary" form="schedule-form">Simpan</button>
          </>
        }>
        <form id="schedule-form" onSubmit={save} className="space-y-3">
          <div>
            <label className="label-field">Jalur</label>
            <select className="input-field" value={modal.data.trailId}
              onChange={(e) => setModal({ ...modal, data: { ...modal.data, trailId: e.target.value } })}>
              {trails.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label-field">Tanggal</label>
            <input type="date" className="input-field" required value={modal.data.date}
              onChange={(e) => setModal({ ...modal, data: { ...modal.data, date: e.target.value } })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Kuota</label>
              <input type="number" className="input-field" required value={modal.data.quota}
                onChange={(e) => setModal({ ...modal, data: { ...modal.data, quota: e.target.value } })} />
            </div>
            <div>
              <label className="label-field">Terpakai</label>
              <input type="number" className="input-field" value={modal.data.used}
                onChange={(e) => setModal({ ...modal, data: { ...modal.data, used: e.target.value } })} />
            </div>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Hapus Jadwal"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setDeleteTarget(null)}>Batal</button>
            <button className="btn-danger" onClick={remove}>Hapus</button>
          </>
        }>
        <p className="text-sm">Yakin ingin menghapus jadwal ini?</p>
      </Modal>
    </div>
  );
}
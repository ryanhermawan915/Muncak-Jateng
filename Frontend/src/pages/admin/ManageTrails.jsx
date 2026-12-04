import { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { trails as initTrails, mountains } from '../../data/dummyData';
import { getStorage, setStorage } from '../../utils/storage';
import Modal from '../../components/Modal';

const empty = { mountainId: mountains[0].id, name: '', basecamp: '', difficulty: 'Mudah', duration: '', quota: 50 };

export default function ManageTrails() {
  const [list, setList] = useState(getStorage('trails', initTrails));
  const [modal, setModal] = useState({ open: false, data: empty });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const save = (e) => {
    e.preventDefault();
    const payload = { ...modal.data, quota: Number(modal.data.quota) };
    let updated;
    if (payload.id) updated = list.map((t) => (t.id === payload.id ? payload : t));
    else updated = [{ ...payload, id: 't' + Date.now() }, ...list];
    setStorage('trails', updated);
    setList(updated);
    setModal({ open: false, data: empty });
  };

  const remove = () => {
    const updated = list.filter((t) => t.id !== deleteTarget.id);
    setStorage('trails', updated);
    setList(updated);
    setDeleteTarget(null);
  };

  const getMountain = (id) => mountains.find((m) => m.id === id)?.name || '-';

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Manajemen Jalur Pendakian</h1>
        <button className="btn-primary flex items-center gap-2" onClick={() => setModal({ open: true, data: empty })}>
          <Plus size={18} /> Tambah
        </button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3">Gunung</th>
              <th className="px-4 py-3">Jalur</th>
              <th className="px-4 py-3">Basecamp</th>
              <th className="px-4 py-3">Durasi</th>
              <th className="px-4 py-3">Kuota</th>
              <th className="px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map((t) => (
              <tr key={t.id} className="border-t">
                <td className="px-4 py-3">{getMountain(t.mountainId)}</td>
                <td className="px-4 py-3 font-medium">{t.name}</td>
                <td className="px-4 py-3">{t.basecamp}</td>
                <td className="px-4 py-3">{t.duration}</td>
                <td className="px-4 py-3">{t.quota}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" onClick={() => setModal({ open: true, data: t })}>
                    <Pencil size={16} />
                  </button>
                  <button className="p-1.5 text-red-600 hover:bg-red-50 rounded" onClick={() => setDeleteTarget(t)}>
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false, data: empty })}
        title={modal.data.id ? 'Edit Jalur' : 'Tambah Jalur'}
        footer={
          <>
            <button className="btn-secondary" onClick={() => setModal({ open: false, data: empty })}>Batal</button>
            <button className="btn-primary" form="trail-form">Simpan</button>
          </>
        }
      >
        <form id="trail-form" onSubmit={save} className="space-y-3">
          <div>
            <label className="label-field">Gunung</label>
            <select className="input-field" value={modal.data.mountainId}
              onChange={(e) => setModal({ ...modal, data: { ...modal.data, mountainId: e.target.value } })}>
              {mountains.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label-field">Nama Jalur</label>
            <input className="input-field" required value={modal.data.name}
              onChange={(e) => setModal({ ...modal, data: { ...modal.data, name: e.target.value } })} />
          </div>
          <div>
            <label className="label-field">Basecamp</label>
            <input className="input-field" value={modal.data.basecamp}
              onChange={(e) => setModal({ ...modal, data: { ...modal.data, basecamp: e.target.value } })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Durasi</label>
              <input className="input-field" value={modal.data.duration}
                onChange={(e) => setModal({ ...modal, data: { ...modal.data, duration: e.target.value } })} />
            </div>
            <div>
              <label className="label-field">Kuota Harian</label>
              <input type="number" className="input-field" value={modal.data.quota}
                onChange={(e) => setModal({ ...modal, data: { ...modal.data, quota: e.target.value } })} />
            </div>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Hapus Jalur"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setDeleteTarget(null)}>Batal</button>
            <button className="btn-danger" onClick={remove}>Hapus</button>
          </>
        }>
        <p className="text-sm">Yakin ingin menghapus {deleteTarget?.name}?</p>
      </Modal>
    </div>
  );
}
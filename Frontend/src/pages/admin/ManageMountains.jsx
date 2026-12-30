
import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { mountainAPI } from '../../services/api';
import Modal from '../../components/Modal';

const empty = {
  name: '',
  location: '',
  province: '',
  height: '',
  difficulty: 'Mudah',
  risk_level: 'Rendah',
  status: 'open',
  image: '',
  description: '',
};

export default function ManageMountains() {
  const [list, setList] = useState([]);
  const [modal, setModal] = useState({ open: false, data: empty });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Mengambil data gunung dari backend
  const fetchMountains = async () => {
    try {
      setError('');
      const result = await mountainAPI.getAll();
      setList(result.data || []);
    } catch (err) {
      setError(err.message || 'Gagal mengambil data gunung');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMountains();
  }, []);

  // Tambah dan edit data gunung
  const save = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');

      const payload = {
        ...modal.data,
        height: Number(modal.data.height),
      };

      if (modal.data.id) {
        await mountainAPI.update(modal.data.id, payload);
      } else {
        await mountainAPI.create(payload);
      }

      await fetchMountains();
      setModal({ open: false, data: empty });
    } catch (err) {
      setError(err.message || 'Gagal menyimpan data gunung');
    } finally {
      setSaving(false);
    }
  };

  // Menghapus data gunung
  const remove = async () => {
    try {
      setError('');
      await mountainAPI.delete(deleteTarget.id);
      setDeleteTarget(null);
      await fetchMountains();
    } catch (err) {
      setError(err.message || 'Gagal menghapus data gunung');
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Manajemen Data Gunung</h1>

        <button
          className="btn-primary flex items-center gap-2"
          onClick={() => setModal({ open: true, data: { ...empty } })}
        >
          <Plus size={18} /> Tambah
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Lokasi</th>
              <th className="px-4 py-3">Tinggi</th>
              <th className="px-4 py-3">Kesulitan</th>
              <th className="px-4 py-3">Aksi</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="px-4 py-6 text-center">
                  Memuat data gunung...
                </td>
              </tr>
            ) : list.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-4 py-6 text-center text-gray-500">
                  Belum ada data gunung.
                </td>
              </tr>
            ) : (
              list.map((m) => (
                <tr key={m.id} className="border-t">
                  <td className="px-4 py-3 font-medium">{m.name}</td>
                  <td className="px-4 py-3">{m.location}</td>
                  <td className="px-4 py-3">{m.height} mdpl</td>
                  <td className="px-4 py-3">{m.difficulty}</td>

                  <td className="px-4 py-3 flex gap-2">
                    <button
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                      onClick={() => setModal({ open: true, data: { ...m } })}
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                      onClick={() => setDeleteTarget(m)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false, data: empty })}
        title={modal.data.id ? 'Edit Gunung' : 'Tambah Gunung'}
        footer={
          <>
            <button
              className="btn-secondary"
              onClick={() => setModal({ open: false, data: empty })}
              disabled={saving}
            >
              Batal
            </button>

            <button
              className="btn-primary"
              form="mountain-form"
              type="submit"
              disabled={saving}
            >
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </>
        }
      >
        <form id="mountain-form" onSubmit={save} className="space-y-3">
          <div>
            <label className="label-field">Nama Gunung</label>
            <input
              className="input-field"
              required
              value={modal.data.name || ''}
              onChange={(e) =>
                setModal({
                  ...modal,
                  data: { ...modal.data, name: e.target.value },
                })
              }
            />
          </div>

          <div>
            <label className="label-field">Lokasi</label>
            <input
              className="input-field"
              required
              value={modal.data.location || ''}
              onChange={(e) =>
                setModal({
                  ...modal,
                  data: { ...modal.data, location: e.target.value },
                })
              }
            />
          </div>

          <div>
            <label className="label-field">Provinsi</label>
            <input
              className="input-field"
              value={modal.data.province || ''}
              onChange={(e) =>
                setModal({
                  ...modal,
                  data: { ...modal.data, province: e.target.value },
                })
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Tinggi (mdpl)</label>
              <input
                type="number"
                min="1"
                className="input-field"
                required
                value={modal.data.height ?? ''}
                onChange={(e) =>
                  setModal({
                    ...modal,
                    data: { ...modal.data, height: e.target.value },
                  })
                }
              />
            </div>

            <div>
              <label className="label-field">Kesulitan</label>
              <select
                className="input-field"
                value={modal.data.difficulty || 'Mudah'}
                onChange={(e) =>
                  setModal({
                    ...modal,
                    data: { ...modal.data, difficulty: e.target.value },
                  })
                }
              >
                <option>Mudah</option>
                <option>Sedang</option>
                <option>Sulit</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Tingkat Risiko</label>
              <select
                className="input-field"
                value={modal.data.risk_level || 'Rendah'}
                onChange={(e) =>
                  setModal({
                    ...modal,
                    data: { ...modal.data, risk_level: e.target.value },
                  })
                }
              >
                <option>Rendah</option>
                <option>Sedang</option>
                <option>Tinggi</option>
              </select>
            </div>

            <div>
              <label className="label-field">Status</label>
              <select
                className="input-field"
                value={modal.data.status || 'open'}
                onChange={(e) =>
                  setModal({
                    ...modal,
                    data: { ...modal.data, status: e.target.value },
                  })
                }
              >
                <option value="open">Buka</option>
                <option value="closed">Tutup</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label-field">URL Gambar</label>
            <input
              className="input-field"
              value={modal.data.image || ''}
              onChange={(e) =>
                setModal({
                  ...modal,
                  data: { ...modal.data, image: e.target.value },
                })
              }
            />
          </div>

          <div>
            <label className="label-field">Deskripsi</label>
            <textarea
              className="input-field"
              rows={3}
              value={modal.data.description || ''}
              onChange={(e) =>
                setModal({
                  ...modal,
                  data: { ...modal.data, description: e.target.value },
                })
              }
            />
          </div>
        </form>
      </Modal>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Gunung"
        footer={
          <>
            <button
              className="btn-secondary"
              onClick={() => setDeleteTarget(null)}
            >
              Batal
            </button>

            <button className="btn-danger" onClick={remove}>
              Hapus
            </button>
          </>
        }
      >
        <p className="text-sm">
          Yakin ingin menghapus {deleteTarget?.name}?
        </p>
      </Modal>
    </div>
  );
}

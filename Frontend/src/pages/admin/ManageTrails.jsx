
import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { mountainAPI, trailAPI } from '../../services/api';
import Modal from '../../components/Modal';

const empty = {
  mountain_id: '',
  name: '',
  basecamp: '',
  difficulty: 'Mudah',
  duration: '',
  quota: 50,
};

export default function ManageTrails() {
  const [list, setList] = useState([]);
  const [mountains, setMountains] = useState([]);
  const [modal, setModal] = useState({ open: false, data: { ...empty } });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Mengambil data jalur dan gunung dari backend
  const fetchData = async () => {
    try {
      setError('');

      const [trailResult, mountainResult] = await Promise.all([
        trailAPI.getAll(),
        mountainAPI.getAll(),
      ]);

      setList(trailResult.data || []);
      setMountains(mountainResult.data || []);
    } catch (err) {
      setError(err.message || 'Gagal mengambil data jalur');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Membuka formulir tambah jalur
  const openAddModal = () => {
    setModal({
      open: true,
      data: {
        ...empty,
        mountain_id: mountains.length > 0 ? mountains[0].id : '',
      },
    });
  };

  // Menambah atau mengedit jalur
  const save = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');

      const payload = {
        mountain_id: Number(modal.data.mountain_id),
        name: modal.data.name,
        basecamp: modal.data.basecamp,
        difficulty: modal.data.difficulty,
        duration: modal.data.duration,
        quota: Number(modal.data.quota),
      };

      if (modal.data.id) {
        await trailAPI.update(modal.data.id, payload);
      } else {
        await trailAPI.create(payload);
      }

      await fetchData();
      setModal({ open: false, data: { ...empty } });
    } catch (err) {
      setError(err.message || 'Gagal menyimpan data jalur');
    } finally {
      setSaving(false);
    }
  };

  // Menghapus jalur
  const remove = async () => {
    try {
      setError('');
      await trailAPI.delete(deleteTarget.id);
      setDeleteTarget(null);
      await fetchData();
    } catch (err) {
      setError(err.message || 'Gagal menghapus data jalur');
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">
          Manajemen Jalur Pendakian
        </h1>

        <button
          className="btn-primary flex items-center gap-2"
          onClick={openAddModal}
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
              <th className="px-4 py-3">Gunung</th>
              <th className="px-4 py-3">Jalur</th>
              <th className="px-4 py-3">Basecamp</th>
              <th className="px-4 py-3">Durasi</th>
              <th className="px-4 py-3">Kuota</th>
              <th className="px-4 py-3">Aksi</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="px-4 py-6 text-center">
                  Memuat data jalur...
                </td>
              </tr>
            ) : list.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-4 py-6 text-center text-gray-500">
                  Belum ada data jalur.
                </td>
              </tr>
            ) : (
              list.map((t) => (
                <tr key={t.id} className="border-t">
                  <td className="px-4 py-3">
                    {t.mountain_name || '-'}
                  </td>

                  <td className="px-4 py-3 font-medium">
                    {t.name}
                  </td>

                  <td className="px-4 py-3">
                    {t.basecamp || '-'}
                  </td>

                  <td className="px-4 py-3">
                    {t.duration || '-'}
                  </td>

                  <td className="px-4 py-3">
                    {t.quota ?? '-'}
                  </td>

                  <td className="px-4 py-3 flex gap-2">
                    <button
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                      onClick={() =>
                        setModal({
                          open: true,
                          data: {
                            ...t,
                            mountain_id: String(t.mountain_id),
                            quota: t.quota ?? 50,
                          },
                        })
                      }
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                      onClick={() => setDeleteTarget(t)}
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
        onClose={() =>
          setModal({ open: false, data: { ...empty } })
        }
        title={modal.data.id ? 'Edit Jalur' : 'Tambah Jalur'}
        footer={
          <>
            <button
              className="btn-secondary"
              onClick={() =>
                setModal({ open: false, data: { ...empty } })
              }
              disabled={saving}
            >
              Batal
            </button>

            <button
              className="btn-primary"
              form="trail-form"
              type="submit"
              disabled={saving || mountains.length === 0}
            >
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </>
        }
      >
        <form
          id="trail-form"
          onSubmit={save}
          className="space-y-3"
        >
          <div>
            <label className="label-field">Gunung</label>

            <select
              className="input-field"
              required
              value={modal.data.mountain_id}
              onChange={(e) =>
                setModal({
                  ...modal,
                  data: {
                    ...modal.data,
                    mountain_id: e.target.value,
                  },
                })
              }
            >
              <option value="">Pilih Gunung</option>

              {mountains.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>

            {mountains.length === 0 && (
              <p className="text-xs text-red-500 mt-1">
                Belum ada data gunung. Tambahkan gunung terlebih dahulu.
              </p>
            )}
          </div>

          <div>
            <label className="label-field">Nama Jalur</label>

            <input
              className="input-field"
              required
              value={modal.data.name}
              onChange={(e) =>
                setModal({
                  ...modal,
                  data: {
                    ...modal.data,
                    name: e.target.value,
                  },
                })
              }
            />
          </div>

          <div>
            <label className="label-field">Basecamp</label>

            <input
              className="input-field"
              value={modal.data.basecamp}
              onChange={(e) =>
                setModal({
                  ...modal,
                  data: {
                    ...modal.data,
                    basecamp: e.target.value,
                  },
                })
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Durasi</label>

              <input
                className="input-field"
                value={modal.data.duration}
                onChange={(e) =>
                  setModal({
                    ...modal,
                    data: {
                      ...modal.data,
                      duration: e.target.value,
                    },
                  })
                }
              />
            </div>

            <div>
              <label className="label-field">Kuota Harian</label>

              <input
                type="number"
                min="0"
                className="input-field"
                value={modal.data.quota}
                onChange={(e) =>
                  setModal({
                    ...modal,
                    data: {
                      ...modal.data,
                      quota: e.target.value,
                    },
                  })
                }
              />
            </div>
          </div>

          <div>
            <label className="label-field">Kesulitan</label>

            <select
              className="input-field"
              value={modal.data.difficulty}
              onChange={(e) =>
                setModal({
                  ...modal,
                  data: {
                    ...modal.data,
                    difficulty: e.target.value,
                  },
                })
              }
            >
              <option>Mudah</option>
              <option>Sedang</option>
              <option>Sulit</option>
            </select>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Jalur"
        footer={
          <>
            <button
              className="btn-secondary"
              onClick={() => setDeleteTarget(null)}
            >
              Batal
            </button>

            <button
              className="btn-danger"
              onClick={remove}
            >
              Hapus
            </button>
          </>
        }
      >
        <p className="text-sm">
          Yakin ingin menghapus jalur {deleteTarget?.name}?
        </p>
      </Modal>
    </div>
  );
}

import { useState } from 'react';
import { getStorage } from '../../utils/storage';
import { users as initUsers } from '../../data/dummyData';
import Modal from '../../components/Modal';

export default function ManageUsers() {
  const [users] = useState(getStorage('users', initUsers));
  const [target, setTarget] = useState(null);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Manajemen Pengguna</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Telepon</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">{u.phone || '-'}</td>
                <td className="px-4 py-3 capitalize">{u.role}</td>
                <td className="px-4 py-3">
                  <button className="text-sm text-blue-600 font-semibold" onClick={() => setTarget(u)}>Detail</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={!!target} onClose={() => setTarget(null)} title="Detail Pengguna">
        {target && (
          <div className="space-y-2 text-sm">
            <p><span className="font-semibold">Nama:</span> {target.name}</p>
            <p><span className="font-semibold">Email:</span> {target.email}</p>
            <p><span className="font-semibold">Telepon:</span> {target.phone || '-'}</p>
            <p><span className="font-semibold">Role:</span> {target.role}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
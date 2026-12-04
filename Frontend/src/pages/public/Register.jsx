import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.password.length < 6) return setError('Password minimal 6 karakter');
    const res = register(form);
    if (!res.ok) return setError(res.message);
    navigate('/');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="card p-8">
        <h1 className="text-2xl font-bold text-center">Daftar Akun</h1>
        <p className="text-center text-gray-500 mt-1 text-sm">Bergabung untuk memesan kuota pendakian.</p>

        {error && <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg mt-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          <div>
            <label className="label-field">Nama Lengkap</label>
            <input className="input-field" required value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label-field">Email</label>
            <input type="email" className="input-field" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label-field">Nomor HP</label>
            <input className="input-field" required value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="label-field">Password</label>
            <input type="password" className="input-field" required value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <button className="btn-primary w-full">Daftar</button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          Sudah punya akun? <Link to="/login" className="text-primary-600 font-semibold">Masuk</Link>
        </p>
      </div>
    </div>
  );
}
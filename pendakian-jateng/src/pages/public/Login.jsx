import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = login(form.email, form.password);
    if (!res.ok) return setError(res.message);
    navigate(res.role === 'admin' ? '/admin' : '/');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="card p-8">
        <h1 className="text-2xl font-bold text-center">Masuk</h1>
        <p className="text-center text-gray-500 mt-1 text-sm">Silakan masuk untuk memesan kuota.</p>

        {error && <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg mt-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          <div>
            <label className="label-field">Email</label>
            <input
              type="email"
              className="input-field"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label-field">Password</label>
            <input
              type="password"
              className="input-field"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>
          <button className="btn-primary w-full">Masuk</button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          Belum punya akun?{' '}
          <Link to="/register" className="text-primary-600 font-semibold">Daftar</Link>
        </p>

        <div className="mt-6 p-3 bg-gray-50 rounded-lg text-xs text-gray-600">
          <p className="font-semibold mb-1">Akun Demo:</p>
          <p>Admin: admin@mail.com / admin123</p>
          <p>User: budi@mail.com / budi123</p>
        </div>
      </div>
    </div>
  );
}
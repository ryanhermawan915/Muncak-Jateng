import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Tent, Sun } from 'lucide-react'; // Tambah ikon
import { mountains, trails, schedules as initSchedules } from '../../data/dummyData';
import { getStorage, setStorage } from '../../utils/storage';
import { formatDate, formatRupiah } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';

export default function Booking() {
  const { mountainId, trailId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const mountain = mountains.find((m) => m.id === mountainId);
  const trail = trails.find((t) => t.id === trailId);

  const [schedules, setSchedules] = useState([]);
  
  // Tambah bookingType di state form
  const [form, setForm] = useState({ 
    scheduleId: '', 
    hikers: 1, 
    phone: user?.phone || '',
    bookingType: 'tektok' // default tektok
  });
  
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const list = getStorage('schedules', initSchedules).filter((s) => s.trailId === trailId);
    setSchedules(list);
    if (list.length) setForm((f) => ({ ...f, scheduleId: list[0].id }));
  }, [trailId]);

  if (!mountain || !trail) return <div className="p-10 text-center">Data tidak ditemukan.</div>;

  const selectedSchedule = schedules.find((s) => s.id === form.scheduleId);
  const sisa = selectedSchedule ? selectedSchedule.quota - selectedSchedule.used : 0;
  
  // Hitung total berdasarkan tipe yang dipilih (tektok atau camp)
  const pricePerHiker = mountain.price ? mountain.price[form.bookingType] : 50000;
  const total = form.hikers * pricePerHiker;

  const validate = () => {
    const e = {};
    if (!form.scheduleId) e.scheduleId = 'Pilih jadwal';
    if (!form.hikers || form.hikers < 1) e.hikers = 'Minimal 1 pendaki';
    if (form.hikers > sisa) e.hikers = `Melebihi sisa kuota (${sisa})`;
    if (!form.phone) e.phone = 'Nomor HP wajib diisi';
    else if (!/^08\d{8,11}$/.test(form.phone)) e.phone = 'Format nomor HP tidak valid';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const allSchedules = getStorage('schedules', initSchedules);
    const idx = allSchedules.findIndex((s) => s.id === form.scheduleId);
    allSchedules[idx].used += Number(form.hikers);
    setStorage('schedules', allSchedules);

    const allBookings = getStorage('bookings', []);
    allBookings.unshift({
      id: 'b' + Date.now(),
      userId: user.id,
      userName: user.name,
      scheduleId: form.scheduleId,
      mountainName: mountain.name,
      trailName: trail.name,
      date: selectedSchedule.date,
      hikers: Number(form.hikers),
      bookingType: form.bookingType, // Simpan tipe pesanan
      totalPrice: total,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    });
    setStorage('bookings', allBookings);

    setSuccess(true);
  };

  if (success) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="card p-8">
          <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto">
            ✓
          </div>
          <h2 className="text-2xl font-bold mt-4">Pemesanan Berhasil!</h2>
          <p className="text-gray-500 mt-2">
            Pemesanan {mountain.name} - {trail.name} ({form.bookingType === 'tektok' ? 'Tektok' : 'Camp'}) untuk {form.hikers} pendaki telah tercatat.
          </p>
          <div className="mt-6 flex gap-2 justify-center">
            <Link to="/riwayat" className="btn-primary">Lihat Riwayat</Link>
            <Link to="/gunung" className="btn-secondary">Pesan Lagi</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link to={`/gunung/${mountainId}`} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600 mb-4">
        <ArrowLeft size={16} /> Kembali ke detail gunung
      </Link>

      <h1 className="text-2xl font-bold">Form Pemesanan</h1>
      <p className="text-gray-500">Isi data pemesanan pendakian dengan benar.</p>

      <div className="card p-4 mt-6 bg-primary-50 border-primary-100">
        <p className="font-semibold">{mountain.name}</p>
        <p className="text-sm text-gray-600">{trail.name} - Basecamp {trail.basecamp}</p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 mt-4 space-y-5">
        
        {/* PILIHAN TIPE PENDAKIAN (TEKTOK / CAMP) */}
        <div>
          <label className="label-field mb-2">Pilih Tipe Pendakian</label>
          <div className="grid grid-cols-2 gap-4">
            {/* Opsi Tektok */}
            <label className={`cursor-pointer border-2 rounded-xl p-4 flex flex-col items-center transition-all ${form.bookingType === 'tektok' ? 'border-primary-600 bg-primary-50' : 'border-gray-200 hover:border-primary-300'}`}>
              <input 
                type="radio" 
                name="bookingType" 
                value="tektok" 
                className="hidden"
                checked={form.bookingType === 'tektok'}
                onChange={(e) => setForm({ ...form, bookingType: e.target.value })}
              />
              <Sun size={28} className={form.bookingType === 'tektok' ? 'text-primary-600' : 'text-gray-400'} />
              <span className="font-bold mt-2">Tektok</span>
              <span className="text-xs text-gray-500 mt-1">Pendakian sehari (tanpa menginap)</span>
              <span className="font-semibold text-primary-700 mt-2">{formatRupiah(mountain.price?.tektok || 0)} / org</span>
            </label>

            {/* Opsi Camp */}
            <label className={`cursor-pointer border-2 rounded-xl p-4 flex flex-col items-center transition-all ${form.bookingType === 'camp' ? 'border-primary-600 bg-primary-50' : 'border-gray-200 hover:border-primary-300'}`}>
              <input 
                type="radio" 
                name="bookingType" 
                value="camp" 
                className="hidden"
                checked={form.bookingType === 'camp'}
                onChange={(e) => setForm({ ...form, bookingType: e.target.value })}
              />
              <Tent size={28} className={form.bookingType === 'camp' ? 'text-primary-600' : 'text-gray-400'} />
              <span className="font-bold mt-2">Camp / Menginap</span>
              <span className="text-xs text-gray-500 mt-1">Boleh menginap di area camping</span>
              <span className="font-semibold text-primary-700 mt-2">{formatRupiah(mountain.price?.camp || 0)} / org</span>
            </label>
          </div>
        </div>

        <div>
          <label className="label-field">Pilih Jadwal</label>
          <select
            value={form.scheduleId}
            onChange={(e) => setForm({ ...form, scheduleId: e.target.value })}
            className="input-field"
          >
            {schedules.map((s) => (
              <option key={s.id} value={s.id} disabled={s.quota - s.used <= 0}>
                {formatDate(s.date)} — sisa {s.quota - s.used}
              </option>
            ))}
          </select>
          {errors.scheduleId && <p className="text-sm text-red-600 mt-1">{errors.scheduleId}</p>}
        </div>

        <div>
          <label className="label-field">Jumlah Pendaki</label>
          <input
            type="number"
            min={1}
            value={form.hikers}
            onChange={(e) => setForm({ ...form, hikers: e.target.value })}
            className="input-field"
          />
          <p className="text-xs text-gray-500 mt-1">Sisa kuota: {sisa}</p>
          {errors.hikers && <p className="text-sm text-red-600 mt-1">{errors.hikers}</p>}
        </div>

        <div>
          <label className="label-field">Nomor HP</label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="input-field"
            placeholder="08xxxxxxxxxx"
          />
          {errors.phone && <p className="text-sm text-red-600 mt-1">{errors.phone}</p>}
        </div>

        {/* RINGKASAN PEMBAYARAN */}
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-600">Tipe ({form.bookingType === 'tektok' ? 'Tektok' : 'Camp'})</span>
            <span className="font-semibold">{formatRupiah(pricePerHiker)}</span>
          </div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-600">Jumlah Pendaki</span>
            <span className="font-semibold">{form.hikers} org</span>
          </div>
          <div className="border-t border-gray-300 my-2 pt-2 flex justify-between items-center">
            <span className="text-gray-800 font-bold">Total Bayar</span>
            <span className="font-extrabold text-primary-700 text-xl">{formatRupiah(total)}</span>
          </div>
        </div>

        <div className="flex items-start gap-2 text-xs text-gray-500 bg-blue-50 p-3 rounded-lg text-blue-700">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
          Pembayaran dilakukan melalui transfer bank atau e-wallet setelah menekan tombol Konfirmasi.
        </div>

        <button type="submit" className="btn-primary w-full py-3 text-lg">Lanjut ke Pembayaran</button>
      </form>
    </div>
  );
}
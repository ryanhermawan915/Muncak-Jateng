import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, AlertCircle, Tent, Sun, ShieldCheck, FileText,
  CheckCircle2, AlertTriangle, CalendarDays, Mail, Phone, Users,
  ChevronLeft, ChevronRight, ChevronDown, CreditCard, Wallet, QrCode,
  Building2, Copy, Check, Printer
} from 'lucide-react';
import { mountains, trails, schedules as initSchedules } from '../../data/dummyData';
import { getStorage, setStorage } from '../../utils/storage';
import { formatDate, formatRupiah } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import bcaLogo from '../../assets/images/payments/bca.png';
import bniLogo from '../../assets/images/payments/bni.png';
import briLogo from '../../assets/images/payments/bri.png';
import danaLogo from '../../assets/images/payments/dana.webp';
import gopayLogo from '../../assets/images/payments/gopay.png';
import linkajaLogo from '../../assets/images/payments/linkaja.png';
import mandiriLogo from '../../assets/images/payments/mandiri.png';
import ovoLogo from '../../assets/images/payments/ovo.jpg';

const INSURANCE_FEE_PER_HIKER = 15000;
const PAYMENT_METHODS = [
  { id: 'bca', name: 'BCA', category: 'Transfer Bank', label: 'BCA Virtual Account', prefix: '88010', icon: 'bank', logo: bcaLogo },
  { id: 'mandiri', name: 'Mandiri', category: 'Transfer Bank', label: 'Mandiri Virtual Account', prefix: '89020', icon: 'bank', logo: mandiriLogo },
  { id: 'bni', name: 'BNI', category: 'Transfer Bank', label: 'BNI Virtual Account', prefix: '88100', icon: 'bank', logo: bniLogo },
  { id: 'bri', name: 'BRI', category: 'Transfer Bank', label: 'BRI Virtual Account', prefix: '88200', icon: 'bank', logo: briLogo },
  { id: 'qris', name: 'QRIS', category: 'E-Wallet & QRIS', label: 'QRIS (Semua E-Wallet & M-Banking)', prefix: 'QRIS-MJ', icon: 'qris', logo: null },
  { id: 'gopay', name: 'GoPay', category: 'E-Wallet & QRIS', label: 'GoPay', prefix: '0812', icon: 'wallet', logo: gopayLogo },
  { id: 'ovo', name: 'OVO', category: 'E-Wallet & QRIS', label: 'OVO', prefix: '0813', icon: 'wallet', logo: ovoLogo },
  { id: 'dana', name: 'DANA', category: 'E-Wallet & QRIS', label: 'DANA', prefix: '0815', icon: 'wallet', logo: danaLogo },
  { id: 'linkaja', name: 'LinkAja', category: 'E-Wallet & QRIS', label: 'LinkAja', prefix: '0811', icon: 'wallet', logo: linkajaLogo },
];
const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const parseWeekday = (dateStr) => {
  const [y, m, d] = (dateStr || '').split('-').map(Number);
  if (!y || !m || !d) return '';
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', { weekday: 'long' });
};

const toDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export default function Booking() {
  const { mountainId, trailId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const mountain = mountains.find((m) => m.id === mountainId);
  const trail = trails.find((t) => t.id === trailId);

  const [schedules, setSchedules] = useState([]);
  
  const todayKey = toDateKey(new Date());
  const currentYear = new Date().getFullYear();

  // Tambah bookingType, email, tanggal bebas ke depan, metode pembayaran, asuransi kecelakaan alam, dan persetujuan S&K di state form
  const [form, setForm] = useState({ 
    date: todayKey,
    hikers: 1, 
    email: user?.email || '',
    phone: user?.phone || '',
    bookingType: 'tektok', // default tektok
    paymentMethod: 'bca',
    useInsurance: false,
    agreeTerms: false,
  });
  
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState('form'); // 'form' | 'payment' | 'success'
  const [paymentCode, setPaymentCode] = useState('');
  const [createdBookingId, setCreatedBookingId] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const pickerRef = useRef(null);

  useEffect(() => {
    const list = getStorage('schedules', initSchedules)
      .filter((s) => s.trailId === trailId)
      .sort((a, b) => a.date.localeCompare(b.date));
    setSchedules(list);
    const firstAvailable = list.find((s) => s.date >= todayKey && s.quota - s.used > 0);
    const defaultDate = firstAvailable ? firstAvailable.date : todayKey;
    setForm((f) => ({ ...f, date: defaultDate }));
    const [y, m] = defaultDate.split('-').map(Number);
    if (y && m) setCalendarMonth(new Date(y, m - 1, 1));
  }, [trailId, todayKey]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setCalendarOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setCalendarOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const scheduleByDate = useMemo(() => {
    const map = {};
    for (const s of schedules) {
      map[s.date] = s;
    }
    return map;
  }, [schedules]);

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({
        day,
        dateKey: toDateKey(new Date(year, month, day)),
      });
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [calendarMonth]);

  const yearOptions = useMemo(() => {
    const maxYear = Math.max(currentYear + 15, calendarMonth.getFullYear() + 5);
    const years = [];
    for (let y = currentYear; y <= maxYear; y++) {
      years.push(y);
    }
    return years;
  }, [currentYear, calendarMonth]);

  if (!mountain || !trail) return <div className="p-10 text-center">Data tidak ditemukan.</div>;

  const existingSchedule = form.date ? scheduleByDate[form.date] : null;
  const activeQuota = existingSchedule ? existingSchedule.quota : trail.quota;
  const activeUsed = existingSchedule ? existingSchedule.used : 0;
  const sisa = form.date ? Math.max(0, activeQuota - activeUsed) : 0;
  
  // Hitung total berdasarkan tipe yang dipilih (tektok/camp) + asuransi opsional
  const hikersCount = Math.max(0, Number(form.hikers) || 0);
  const pricePerHiker = mountain.price ? mountain.price[form.bookingType] : 50000;
  const ticketSubtotal = hikersCount * pricePerHiker;
  const insuranceSubtotal = form.useInsurance ? hikersCount * INSURANCE_FEE_PER_HIKER : 0;
  const total = ticketSubtotal + insuranceSubtotal;

  const selectedPayment =
    PAYMENT_METHODS.find((m) => m.id === form.paymentMethod) || PAYMENT_METHODS[0];

  const validate = () => {
    const e = {};
    if (!form.date) e.date = 'Pilih tanggal pendakian';
    else if (form.date < todayKey) e.date = 'Tanggal pendakian tidak boleh di masa lalu';
    if (!form.hikers || form.hikers < 1) e.hikers = 'Minimal 1 pendaki';
    if (form.hikers > sisa) e.hikers = `Melebihi sisa kuota (${sisa})`;
    if (!form.email.trim()) e.email = 'Email wajib diisi';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Format email tidak valid';
    if (!form.phone) e.phone = 'Nomor HP wajib diisi';
    else if (!/^08\d{8,11}$/.test(form.phone)) e.phone = 'Format nomor HP tidak valid';
    if (!form.paymentMethod) e.paymentMethod = 'Pilih metode pembayaran';
    if (!form.agreeTerms) e.agreeTerms = 'Anda wajib menyetujui Syarat & Ketentuan pendakian';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const suffix = String(Date.now()).slice(-8);
    setPaymentCode(`${selectedPayment.prefix}${suffix}`);
    setStep('payment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmPayment = () => {
    const allSchedules = getStorage('schedules', initSchedules);
    const idx = allSchedules.findIndex(
      (s) => s.trailId === trailId && s.date === form.date
    );
    let finalScheduleId;

    if (idx !== -1) {
      allSchedules[idx].used += Number(form.hikers);
      finalScheduleId = allSchedules[idx].id;
    } else {
      finalScheduleId = `s_${trailId}_${form.date}`;
      allSchedules.push({
        id: finalScheduleId,
        trailId,
        date: form.date,
        quota: trail.quota,
        used: Number(form.hikers),
      });
    }
    setStorage('schedules', allSchedules);

    const newBookingId = 'b' + Date.now();
    const allBookings = getStorage('bookings', []);
    allBookings.unshift({
      id: newBookingId,
      userId: user.id,
      userName: user.name,
      email: form.email.trim(),
      phone: form.phone,
      scheduleId: finalScheduleId,
      mountainName: mountain.name,
      trailName: trail.name,
      date: form.date,
      hikers: Number(form.hikers),
      bookingType: form.bookingType, // Simpan tipe pesanan
      paymentMethod: selectedPayment.label,
      paymentCode,
      useInsurance: form.useInsurance,
      insuranceFee: insuranceSubtotal,
      totalPrice: total,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    });
    setStorage('bookings', allBookings);
    setCreatedBookingId(newBookingId);

    setStep('success');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(paymentCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(false);
    }
  };

  if (step === 'payment') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <button
          type="button"
          onClick={() => setStep('form')}
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600 mb-4 cursor-pointer"
        >
          <ArrowLeft size={16} /> Kembali ubah data / metode pembayaran
        </button>

        <div className="card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              {selectedPayment.logo && (
                <div className="w-14 h-10 bg-white rounded-xl border border-gray-200 p-1.5 flex items-center justify-center flex-shrink-0">
                  <img
                    src={selectedPayment.logo}
                    alt={selectedPayment.name}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              )}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-primary-700">
                  Menunggu Konfirmasi Pembayaran
                </p>
                <h1 className="text-2xl font-extrabold text-gray-900 mt-0.5">
                  {selectedPayment.label}
                </h1>
              </div>
            </div>
            <span className="text-xs font-bold bg-primary-50 text-primary-700 px-3 py-1.5 rounded-full">
              {selectedPayment.category}
            </span>
          </div>

          <div className="bg-primary-50/70 border border-primary-100 rounded-2xl p-5 text-center">
            <p className="text-xs font-semibold text-gray-600">
              {selectedPayment.id === 'qris'
                ? 'Kode Referensi QRIS Instan'
                : selectedPayment.category === 'Transfer Bank'
                ? 'Nomor Virtual Account'
                : `Nomor / ID Pembayaran ${selectedPayment.name}`}
            </p>
            <div className="mt-2 flex items-center justify-center gap-2 flex-wrap">
              <span className="font-mono text-2xl font-extrabold tracking-wider text-gray-900">
                {paymentCode}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="btn-secondary text-xs px-3 py-1.5 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedCode ? (
                  <>
                    <Check size={14} className="text-primary-600" /> Disalin
                  </>
                ) : (
                  <>
                    <Copy size={14} /> Salin
                  </>
                )}
              </button>
            </div>
            <p className="mt-4 text-sm text-gray-600">Total yang harus dibayar:</p>
            <p className="text-3xl font-extrabold text-primary-700 mt-0.5">
              {formatRupiah(total)}
            </p>
          </div>

          <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Gunung &amp; Jalur</span>
              <span className="font-semibold text-gray-900">
                {mountain.name} — {trail.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Tanggal Mendaki</span>
              <span className="font-semibold text-gray-900">{formatDate(form.date)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Pendaki &amp; Tipe</span>
              <span className="font-semibold text-gray-900">
                {form.hikers} orang ({form.bookingType === 'tektok' ? 'Tektok' : 'Camp'})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Asuransi Kecelakaan Alam</span>
              <span className="font-semibold text-gray-900">
                {form.useInsurance ? formatRupiah(insuranceSubtotal) : 'Tidak dipilih'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">E-Tiket ke Email</span>
              <span className="font-semibold text-gray-900">{form.email}</span>
            </div>
          </div>

          <div className="text-xs text-gray-600 bg-blue-50 border border-blue-100 rounded-xl p-3.5 leading-relaxed">
            <strong>Cara Pembayaran:</strong> Buka aplikasi mobile banking atau e-wallet{' '}
            <strong>{selectedPayment.name}</strong>, masukkan kode/nomor pembayaran di atas sesuai nominal{' '}
            <strong>{formatRupiah(total)}</strong>, lalu tekan tombol konfirmasi di bawah ini.
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => setStep('form')}
              className="btn-secondary py-3 flex-1 cursor-pointer"
            >
              Ubah Pesanan
            </button>
            <button
              type="button"
              onClick={handleConfirmPayment}
              className="btn-primary py-3 flex-1 text-base cursor-pointer"
            >
              Konfirmasi &amp; Selesaikan Pembayaran
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'success') {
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
          <p className="text-sm text-gray-600 mt-2">
            E-tiket dikirim ke: <strong className="text-gray-900">{form.email}</strong>
          </p>
          <p className="text-sm text-gray-600 mt-1">
            Metode Pembayaran: <strong className="text-gray-900">{selectedPayment.label}</strong>
          </p>
          <p className="text-sm text-gray-600 mt-1">
            Asuransi Kecelakaan Alam:{' '}
            <strong className={form.useInsurance ? 'text-primary-700' : 'text-gray-700'}>
              {form.useInsurance
                ? `Ya (${formatRupiah(insuranceSubtotal)})`
                : 'Tidak menggunakan asuransi'}
            </strong>
          </p>
          <div className="mt-6 flex flex-wrap gap-2 justify-center">
            {createdBookingId && (
              <Link
                to={`/tiket/${createdBookingId}`}
                className="btn-primary inline-flex items-center gap-2"
              >
                <Printer size={16} /> Cetak Bukti Tiket
              </Link>
            )}
            <Link to="/riwayat" className="btn-secondary">Lihat Riwayat</Link>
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

      {/* SYARAT & KETENTUAN PENDAKIAN (DI BAGIAN ATAS FORM) */}
      <section className="card mt-4 border border-amber-200 bg-amber-50/60 p-5 sm:p-6">
        <div className="flex items-center gap-2.5 text-amber-900 font-extrabold text-base sm:text-lg mb-3">
          <FileText size={20} className="text-amber-700 flex-shrink-0" />
          <h2>Syarat &amp; Ketentuan Pendakian (S&amp;K)</h2>
        </div>

        <ul className="space-y-2.5 text-sm text-gray-700 leading-relaxed">
          <li className="flex items-start gap-2">
            <CheckCircle2 size={16} className="text-primary-700 flex-shrink-0 mt-0.5" />
            <span>
              Pendaki wajib dalam kondisi fisik sehat, membawa kartu identitas asli (KTP/SIM/Kartu Pelajar), serta perlengkapan keselamatan standar pendakian.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 size={16} className="text-primary-700 flex-shrink-0 mt-0.5" />
            <span>
              Wajib melakukan registrasi ulang di basecamp resmi {trail.basecamp}, mematuhi batas kuota, serta membawa turun seluruh sampah pribadi.
            </span>
          </li>
          <li className="flex items-start gap-2 bg-white/90 border border-amber-200 rounded-xl p-3 text-gray-800">
            <AlertTriangle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
            <span>
              <strong>Ketentuan Asuransi Kecelakaan Alam:</strong> Asuransi yang disediakan pada layanan ini adalah <strong>asuransi kecelakaan alam</strong> (cedera fisik akibat insiden alam atau kecelakaan di jalur pendakian, seperti terpeleset, tertimpa pohon/batu, atau evakuasi kecelakaan jalur). Asuransi ini <strong>BUKAN asuransi sakit</strong> — segala bentuk penyakit bawaan maupun sakit mendadak saat mendaki (seperti maag, asma, kelelahan/penyakit medis pribadi, atau gangguan jantung) <strong>tidak ditanggung</strong>.
            </span>
          </li>
          {mountain.rules?.length > 0 && (
            <li className="flex items-start gap-2">
              <CheckCircle2 size={16} className="text-primary-700 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Aturan Khusus {mountain.name}:</strong> {mountain.rules.join(' • ')}.
              </span>
            </li>
          )}
        </ul>
      </section>

      <form onSubmit={handleSubmit} className="card overflow-visible p-6 mt-4 space-y-5">
        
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

        {/* PILIH JADWAL (KLIK UNTUK BUKA KALENDER — BEBAS PILIH TANGGAL KE DEPAN) */}
        <div ref={pickerRef} className="relative">
          <div className="flex items-center justify-between mb-1.5">
            <label className="label-field flex items-center gap-1.5 mb-0">
              <CalendarDays size={16} className="text-primary-600" />
              Pilih Jadwal Pendakian
            </label>
            <span className="text-xs text-gray-500">
              Kuota harian: {trail.quota} pendaki / hari
            </span>
          </div>

          <button
            type="button"
            onClick={() => setCalendarOpen((open) => !open)}
            className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border-2 bg-white text-left transition-all cursor-pointer ${
              calendarOpen
                ? 'border-primary-600 ring-4 ring-primary-500/15'
                : 'border-gray-200 hover:border-primary-400'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-700 flex items-center justify-center flex-shrink-0">
                <CalendarDays size={20} />
              </div>
              {form.date ? (
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-primary-700">
                    {parseWeekday(form.date)}
                  </p>
                  <p className="font-bold text-gray-900 truncate">
                    {formatDate(form.date)}
                  </p>
                </div>
              ) : (
                <span className="text-gray-400 font-medium">
                  Klik untuk memilih tanggal pada kalender...
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5 flex-shrink-0">
              {form.date && (
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                    sisa > 0
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  {sisa > 0 ? `Sisa ${sisa}` : 'Penuh'}
                </span>
              )}
              <ChevronDown
                size={18}
                className={`text-gray-500 transition-transform duration-200 ${
                  calendarOpen ? 'rotate-180 text-primary-600' : ''
                }`}
              />
            </div>
          </button>

          {/* Popover Kalender */}
          {calendarOpen && (
            <div className="mt-2 sm:absolute sm:left-0 sm:right-0 sm:z-30 bg-white rounded-2xl border border-gray-200 shadow-2xl p-4 sm:p-5">
              {/* Header Navigasi Bulan & Tahun */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <select
                    value={calendarMonth.getMonth()}
                    onChange={(e) =>
                      setCalendarMonth(
                        (prev) => new Date(prev.getFullYear(), Number(e.target.value), 1)
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-gray-50 font-bold text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
                    aria-label="Pilih Bulan"
                  >
                    {MONTH_NAMES.map((name, idx) => (
                      <option key={name} value={idx}>
                        {name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={calendarMonth.getFullYear()}
                    onChange={(e) =>
                      setCalendarMonth(
                        (prev) => new Date(Number(e.target.value), prev.getMonth(), 1)
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-gray-50 font-bold text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
                    aria-label="Pilih Tahun"
                  >
                    {yearOptions.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const now = new Date();
                      setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                    }}
                    className="px-2.5 py-1.5 text-xs font-bold rounded-lg bg-primary-50 text-primary-700 hover:bg-primary-100 cursor-pointer"
                  >
                    Hari Ini
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCalendarMonth(
                        (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                      )
                    }
                    className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-700 cursor-pointer"
                    aria-label="Bulan sebelumnya"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCalendarMonth(
                        (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                      )
                    }
                    className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-700 cursor-pointer"
                    aria-label="Bulan berikutnya"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              {/* Nama Hari */}
              <div className="grid grid-cols-7 gap-1 mb-1.5">
                {DAY_NAMES.map((dayName, idx) => (
                  <div
                    key={dayName}
                    className={`text-center text-[11px] font-bold py-1 uppercase ${
                      idx === 0 ? 'text-red-500' : 'text-gray-400'
                    }`}
                  >
                    {dayName}
                  </div>
                ))}
              </div>

              {/* Grid Tanggal */}
              <div className="grid grid-cols-7 gap-1.5">
                {calendarDays.map((cell, idx) => {
                  if (!cell) {
                    return <div key={`empty-${idx}`} className="h-12 sm:h-14 rounded-xl" />;
                  }

                  const isPast = cell.dateKey < todayKey;
                  const sched = scheduleByDate[cell.dateKey];
                  const cellQuota = sched ? sched.quota : trail.quota;
                  const cellUsed = sched ? sched.used : 0;
                  const remaining = Math.max(0, cellQuota - cellUsed);
                  const isAvailable = !isPast && remaining > 0;
                  const isFull = !isPast && remaining === 0;
                  const isLow =
                    isAvailable && remaining <= Math.max(10, Math.floor(cellQuota * 0.2));
                  const isSelected = form.date === cell.dateKey;

                  return (
                    <button
                      key={cell.dateKey}
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => {
                        if (!isAvailable) return;
                        setForm({ ...form, date: cell.dateKey });
                        setCalendarOpen(false);
                      }}
                      className={`h-12 sm:h-14 rounded-xl border flex flex-col items-center justify-center transition-all ${
                        isSelected
                          ? 'bg-primary-600 border-primary-600 text-white shadow-md scale-[1.02] cursor-pointer'
                          : isAvailable
                          ? isLow
                            ? 'bg-amber-50 border-amber-200 text-amber-900 hover:border-amber-400 cursor-pointer'
                            : 'bg-emerald-50/80 border-emerald-200 text-emerald-900 hover:border-primary-500 hover:bg-emerald-100/70 cursor-pointer'
                          : isFull
                          ? 'bg-red-50 border-red-200 text-red-400 cursor-not-allowed'
                          : 'bg-gray-50/70 border-gray-100 text-gray-300 cursor-not-allowed'
                      }`}
                    >
                      <span className="text-xs sm:text-sm font-bold leading-none">
                        {cell.day}
                      </span>
                      {!isPast && (
                        <span
                          className={`text-[10px] font-semibold mt-1 leading-none ${
                            isSelected
                              ? 'text-primary-100'
                              : isFull
                              ? 'text-red-500'
                              : isLow
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                          }`}
                        >
                          {isFull ? 'Penuh' : `${remaining}`}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Legenda Kalender */}
              <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Tersedia
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Menipis
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Penuh
                  </span>
                </div>
                <span className="text-gray-400">Pilih tanggal mulai hari ini hingga tahun mendatang</span>
              </div>
            </div>
          )}
          {errors.date && <p className="text-sm text-red-600 mt-1">{errors.date}</p>}
        </div>

        {/* JUMLAH PENDAKI */}
        <div>
          <label className="label-field">Jumlah Pendaki</label>
          <div className="flex items-center gap-2 max-w-xs">
            <button
              type="button"
              onClick={() =>
                setForm((f) => ({ ...f, hikers: Math.max(1, (Number(f.hikers) || 1) - 1) }))
              }
              className="w-10 h-10 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 font-bold text-lg text-gray-700 cursor-pointer"
              aria-label="Kurangi pendaki"
            >
              -
            </button>
            <input
              type="number"
              min={1}
              max={Math.max(1, sisa)}
              value={form.hikers}
              onChange={(e) => setForm({ ...form, hikers: e.target.value })}
              className="input-field text-center font-bold"
            />
            <button
              type="button"
              onClick={() =>
                setForm((f) => ({
                  ...f,
                  hikers: Math.min(Math.max(1, sisa), (Number(f.hikers) || 1) + 1),
                }))
              }
              className="w-10 h-10 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 font-bold text-lg text-gray-700 cursor-pointer"
              aria-label="Tambah pendaki"
            >
              +
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Sisa kuota pada jadwal terpilih: <strong>{sisa} pendaki</strong>
          </p>
          {errors.hikers && <p className="text-sm text-red-600 mt-1">{errors.hikers}</p>}
        </div>

        {/* KONTAK PENDAKI: EMAIL & NOMOR HP */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label-field flex items-center gap-1.5">
              <Mail size={14} className="text-primary-600" /> Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field"
              placeholder="nama@email.com"
            />
            <p className="text-[11px] text-gray-500 mt-1">E-tiket & bukti pendaftaran dikirim ke email ini.</p>
            {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="label-field flex items-center gap-1.5">
              <Phone size={14} className="text-primary-600" /> Nomor HP / WhatsApp
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
              placeholder="08xxxxxxxxxx"
            />
            <p className="text-[11px] text-gray-500 mt-1">Nomor aktif untuk konfirmasi basecamp & darurat.</p>
            {errors.phone && <p className="text-sm text-red-600 mt-1">{errors.phone}</p>}
          </div>
        </div>

        {/* PILIHAN ASURANSI KECELAKAAN ALAM (OPSIONAL) */}
        <div
          className={`rounded-xl border-2 p-4 transition-all ${
            form.useInsurance
              ? 'border-primary-600 bg-primary-50/70'
              : 'border-gray-200 bg-gray-50/50 hover:border-primary-300'
          }`}
        >
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.useInsurance}
              onChange={(e) => setForm({ ...form, useInsurance: e.target.checked })}
              className="mt-1 w-5 h-5 accent-primary-600 rounded cursor-pointer flex-shrink-0"
            />
            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-gray-900 flex items-center gap-1.5">
                  <ShieldCheck size={18} className="text-primary-600" />
                  Tambah Asuransi Kecelakaan Alam (Opsional)
                </span>
                <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-primary-100 text-primary-800">
                  + {formatRupiah(INSURANCE_FEE_PER_HIKER)} / pendaki
                </span>
              </div>
              <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
                Centang jika ingin membeli perlindungan asuransi kecelakaan alam selama berada di jalur pendakian. Jika tidak dicentang, tidak ada biaya tambahan.
                <span className="block mt-1 font-semibold text-amber-800">
                  *Hanya menanggung kecelakaan alam di jalur, tidak menanggung sakit atau penyakit bawaan.
                </span>
              </p>
            </div>
          </label>
        </div>

        {/* PILIH METODE PEMBAYARAN */}
        <div>
          <label className="label-field flex items-center gap-1.5 mb-2">
            <CreditCard size={16} className="text-primary-600" />
            Pilih Metode Pembayaran
          </label>

          <div className="space-y-4">
            {['Transfer Bank', 'E-Wallet & QRIS'].map((group) => (
              <div key={group}>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  {group}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {PAYMENT_METHODS.filter((m) => m.category === group).map((method) => {
                    const isSelected = form.paymentMethod === method.id;
                    const IconComp =
                      method.icon === 'bank'
                        ? Building2
                        : method.icon === 'qris'
                        ? QrCode
                        : Wallet;

                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setForm({ ...form, paymentMethod: method.id })}
                        className={`flex items-center justify-between gap-2 px-3.5 py-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-primary-600 bg-primary-50/80 text-primary-900 shadow-sm'
                            : 'border-gray-200 bg-white text-gray-700 hover:border-primary-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-11 h-8 bg-white rounded-lg border border-gray-100 p-1 flex items-center justify-center flex-shrink-0">
                            {method.logo ? (
                              <img
                                src={method.logo}
                                alt={method.name}
                                className="max-h-full max-w-full object-contain"
                              />
                            ) : (
                              <IconComp
                                size={18}
                                className={isSelected ? 'text-primary-600' : 'text-gray-500'}
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-sm truncate">{method.name}</p>
                            <p className="text-[10px] text-gray-500 truncate">
                              {method.category === 'Transfer Bank' ? 'Virtual Account' : 'Bayar Instan'}
                            </p>
                          </div>
                        </div>
                        {isSelected && (
                          <span className="w-4 h-4 rounded-full bg-primary-600 text-white flex items-center justify-center flex-shrink-0">
                            <Check size={11} strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          {errors.paymentMethod && <p className="text-sm text-red-600 mt-1">{errors.paymentMethod}</p>}
        </div>

        {/* PERSETUJUAN S&K */}
        <div>
          <label className="flex items-start gap-2.5 cursor-pointer text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.agreeTerms}
              onChange={(e) => setForm({ ...form, agreeTerms: e.target.checked })}
              className="mt-0.5 w-4 h-4 accent-primary-600 rounded cursor-pointer flex-shrink-0"
            />
            <span>
              Saya telah membaca dan menyetujui seluruh <strong>Syarat &amp; Ketentuan Pendakian</strong> di atas, termasuk ketentuan bahwa asuransi hanya berlaku untuk kecelakaan alam dan bukan asuransi sakit.
            </span>
          </label>
          {errors.agreeTerms && <p className="text-sm text-red-600 mt-1">{errors.agreeTerms}</p>}
        </div>

        {/* RINGKASAN PEMBAYARAN */}
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <div className="flex justify-between items-center mb-2 text-sm">
            <span className="text-gray-600">Tipe ({form.bookingType === 'tektok' ? 'Tektok' : 'Camp'})</span>
            <span className="font-semibold">{formatRupiah(pricePerHiker)} / org</span>
          </div>
          <div className="flex justify-between items-center mb-2 text-sm">
            <span className="text-gray-600">Subtotal Tiket ({hikersCount} org)</span>
            <span className="font-semibold">{formatRupiah(ticketSubtotal)}</span>
          </div>
          <div className="flex justify-between items-center mb-2 text-sm">
            <span className="text-gray-600">
              Asuransi Kecelakaan Alam{' '}
              <span className="text-xs text-gray-400">
                ({form.useInsurance ? `${hikersCount} org × ${formatRupiah(INSURANCE_FEE_PER_HIKER)}` : 'Tidak dipilih'})
              </span>
            </span>
            <span className={`font-semibold ${form.useInsurance ? 'text-primary-700' : 'text-gray-500'}`}>
              {formatRupiah(insuranceSubtotal)}
            </span>
          </div>
          <div className="flex justify-between items-center mb-2 text-sm">
            <span className="text-gray-600">Metode Pembayaran</span>
            <span className="font-semibold text-gray-900">{selectedPayment.label}</span>
          </div>
          <div className="border-t border-gray-300 my-2 pt-2 flex justify-between items-center">
            <span className="text-gray-800 font-bold">Total Bayar</span>
            <span className="font-extrabold text-primary-700 text-xl">{formatRupiah(total)}</span>
          </div>
        </div>

        <div className="flex items-start gap-2 text-xs text-gray-500 bg-blue-50 p-3 rounded-lg text-blue-700">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
          Kode pembayaran / Virtual Account <strong>{selectedPayment.label}</strong> akan ditampilkan setelah menekan tombol Lanjut ke Pembayaran.
        </div>

        <button type="submit" className="btn-primary w-full py-3 text-lg">Lanjut ke Pembayaran</button>
      </form>
    </div>
  );
}
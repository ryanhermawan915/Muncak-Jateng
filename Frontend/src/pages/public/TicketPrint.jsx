import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, Printer, CheckCircle2, XCircle, MapPin, CalendarDays,
  Users, ShieldCheck, CreditCard, Mail, Phone, Mountain, Tent, Sun,
  FileCheck2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { mountains, trails, bookings as initBookings } from '../../data/dummyData';
import { getStorage } from '../../utils/storage';
import { formatDate, formatRupiah } from '../../utils/format';
import logoImg from '../../assets/images/logo.jpg';

const parseWeekday = (dateStr) => {
  const [y, m, d] = (dateStr || '').split('-').map(Number);
  if (!y || !m || !d) return '';
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', { weekday: 'long' });
};

// Generator pola kotak verifikasi SVG deterministik dari kode booking
function TicketVerificationMatrix({ code }) {
  const size = 9;
  let hash = 2166136261;
  for (let i = 0; i < code.length; i++) {
    hash ^= code.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const cells = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const isCorner =
        (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
      let active = false;
      if (isCorner) {
        const lr = r < 3 ? r : r - (size - 3);
        const lc = c < 3 ? c : c - (size - 3);
        active = lr === 0 || lr === 2 || lc === 0 || lc === 2 || (lr === 1 && lc === 1);
      } else {
        const bit = ((hash >>> ((r * size + c) % 24)) ^ (r * 7 + c * 13)) & 1;
        active = bit === 1;
      }
      if (active) {
        cells.push(<rect key={`${r}-${c}`} x={c * 10} y={r * 10} width="9" height="9" rx="1.5" />);
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size * 10} ${size * 10}`}
      className="w-24 h-24 text-gray-900 fill-current"
      aria-label={`Kode Verifikasi ${code}`}
    >
      {cells}
    </svg>
  );
}

export default function TicketPrint() {
  const { bookingId } = useParams();
  const { user } = useAuth();

  const allBookings = getStorage('bookings', initBookings);
  const booking = allBookings.find((b) => b.id === bookingId);

  if (!booking || (user?.role !== 'admin' && booking.userId !== user?.id)) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="card p-8">
          <h1 className="text-xl font-bold text-gray-800">Tiket Tidak Ditemukan</h1>
          <p className="text-sm text-gray-500 mt-2">
            Data bukti pemesanan tidak tersedia atau bukan milik akun ini.
          </p>
          <Link to="/riwayat" className="btn-primary mt-5 inline-flex items-center gap-2">
            <ArrowLeft size={16} /> Kembali ke Riwayat
          </Link>
        </div>
      </div>
    );
  }

  const mountain = mountains.find((m) => m.name === booking.mountainName);
  const trail = trails.find(
    (t) => t.name === booking.trailName && (!mountain || t.mountainId === mountain.id)
  );
  const bookingCode = `MJ-${String(booking.id).toUpperCase().slice(-8)}`;
  const isConfirmed = booking.status === 'confirmed';

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 print:p-0 print:max-w-none">
      {/* Bar Aksi (Disembunyikan saat cetak) */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 print:hidden">
        <Link
          to="/riwayat"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-primary-700"
        >
          <ArrowLeft size={16} /> Kembali ke Riwayat Pemesanan
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 shadow-md cursor-pointer"
        >
          <Printer size={18} /> Cetak Bukti / Simpan PDF
        </button>
      </div>

      {/* Lembar Bukti Cetak Resmi */}
      <div className="bg-white rounded-3xl border-2 border-gray-200 shadow-lg overflow-hidden print:shadow-none print:rounded-2xl print:border-gray-400">
        {/* Header Dokumen */}
        <div className="bg-gradient-to-r from-primary-900 via-primary-800 to-primary-700 text-white px-6 py-6 sm:px-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-white rounded-xl p-1.5 shadow-sm">
              <img src={logoImg} alt="Muncak Jateng" className="h-12 w-auto object-contain" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-primary-200">
                Sistem Informasi Pendakian Jawa Tengah
              </p>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                E-Tiket &amp; Bukti Pembayaran Resmi
              </h1>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-[11px] uppercase tracking-wider text-primary-200">Kode Booking</p>
            <p className="font-mono text-lg sm:text-xl font-extrabold tracking-wider">
              {bookingCode}
            </p>
            <span
              className={`inline-flex items-center gap-1 mt-1 text-xs font-extrabold px-3 py-1 rounded-full ${
                isConfirmed
                  ? 'bg-emerald-400 text-emerald-950'
                  : 'bg-red-500 text-white'
              }`}
            >
              {isConfirmed ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
              {isConfirmed ? 'LUNAS / TERKONFIRMASI' : 'DIBATALKAN'}
            </span>
          </div>
        </div>

        {/* Konten Utama Tiket */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Sorotan Gunung & Tanggal */}
          <div className="grid sm:grid-cols-12 gap-4 bg-primary-50/70 border border-primary-100 rounded-2xl p-5">
            <div className="sm:col-span-7 space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-primary-700 flex items-center gap-1.5">
                <Mountain size={14} /> Destinasi Pendakian
              </p>
              <h2 className="text-2xl font-extrabold text-gray-900">
                {booking.mountainName}
              </h2>
              <p className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                <MapPin size={14} className="text-primary-600 flex-shrink-0" />
                {booking.trailName}
                {trail?.basecamp ? ` — Basecamp ${trail.basecamp}` : ''}
              </p>
              {mountain?.height && (
                <p className="text-xs text-gray-500">
                  Ketinggian: {mountain.height} mdpl • Kesulitan: {mountain.difficulty}
                </p>
              )}
            </div>

            <div className="sm:col-span-5 sm:border-l sm:border-primary-200 sm:pl-5 flex flex-col justify-center space-y-2">
              <div>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <CalendarDays size={13} className="text-primary-600" /> Tanggal Pendakian
                </p>
                <p className="font-extrabold text-gray-900 text-base">
                  {parseWeekday(booking.date)}, {formatDate(booking.date)}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 text-xs pt-1">
                <span className="inline-flex items-center gap-1 bg-white border border-primary-200 text-primary-800 font-bold px-2.5 py-1 rounded-lg">
                  <Users size={13} /> {booking.hikers} Pendaki
                </span>
                <span className="inline-flex items-center gap-1 bg-white border border-primary-200 text-primary-800 font-bold px-2.5 py-1 rounded-lg">
                  {booking.bookingType === 'camp' ? <Tent size={13} /> : <Sun size={13} />}
                  {booking.bookingType === 'camp' ? 'Camp / Menginap' : 'Tektok'}
                </span>
              </div>
            </div>
          </div>

          {/* Grid Data Pemesan & Rincian Pembayaran */}
          <div className="grid sm:grid-cols-2 gap-6">
            {/* Data Ketua / Pemesan */}
            <div className="rounded-2xl border border-gray-200 p-5 space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 border-b border-gray-100 pb-2">
                Data Pemesan / Ketua Tim
              </h3>
              <div className="space-y-2 text-sm">
                <div>
                  <p className="text-xs text-gray-400">Nama Lengkap</p>
                  <p className="font-bold text-gray-900">
                    {booking.userName || user?.name || '-'}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <Mail size={14} className="text-primary-600 flex-shrink-0" />
                  <span>{booking.email || user?.email || '-'}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <Phone size={14} className="text-primary-600 flex-shrink-0" />
                  <span>{booking.phone || user?.phone || '-'}</span>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Waktu Transaksi</p>
                  <p className="text-xs font-medium text-gray-700">
                    {booking.createdAt
                      ? new Date(booking.createdAt).toLocaleString('id-ID', {
                          dateStyle: 'long',
                          timeStyle: 'short',
                        })
                      : '-'}
                  </p>
                </div>
              </div>
            </div>

            {/* Rincian Pembayaran & Asuransi */}
            <div className="rounded-2xl border border-gray-200 p-5 space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 border-b border-gray-100 pb-2">
                Rincian Pembayaran &amp; Asuransi
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-gray-500 flex items-center gap-1.5">
                    <CreditCard size={14} className="text-primary-600" /> Metode
                  </span>
                  <span className="font-bold text-gray-900 text-right">
                    {booking.paymentMethod || 'Transfer Bank / E-Wallet'}
                  </span>
                </div>
                {booking.paymentCode && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-gray-500">Ref. Bayar</span>
                    <span className="font-mono text-xs font-bold text-gray-800">
                      {booking.paymentCode}
                    </span>
                  </div>
                )}
                <div className="flex items-start justify-between gap-2">
                  <span className="text-gray-500 flex items-center gap-1.5">
                    <ShieldCheck size={14} className="text-primary-600" /> Asuransi
                  </span>
                  <span className="font-semibold text-right text-gray-900">
                    {booking.useInsurance
                      ? `Kecelakaan Alam (${formatRupiah(booking.insuranceFee || 0)})`
                      : 'Tidak menggunakan asuransi'}
                  </span>
                </div>
                <div className="pt-2 border-t border-gray-200 flex items-center justify-between">
                  <span className="font-bold text-gray-800">Total Dibayar</span>
                  <span className="text-lg font-extrabold text-primary-700">
                    {formatRupiah(booking.totalPrice)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Garis Sobek + Verifikasi Basecamp */}
          <div className="border-t-2 border-dashed border-gray-300 pt-6 flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="space-y-2 text-xs text-gray-600 flex-1">
              <p className="font-extrabold text-sm text-gray-900 flex items-center gap-1.5">
                <FileCheck2 size={16} className="text-primary-600" />
                Instruksi Check-In di Pos Basecamp
              </p>
              <ul className="space-y-1 list-disc list-inside leading-relaxed">
                <li>Tunjukkan bukti cetak atau e-tiket ini kepada petugas registrasi basecamp.</li>
                <li>Wajib membawa kartu identitas asli (KTP/SIM/Kartu Pelajar) seluruh anggota tim.</li>
                <li>Bawa kembali seluruh sampah pribadi dan patuhi aturan keselamatan jalur.</li>
                <li>Asuransi (bila dibeli) hanya menanggung kecelakaan alam di jalur, bukan sakit pribadi.</li>
              </ul>
            </div>

            <div className="flex flex-col items-center bg-gray-50 border border-gray-200 rounded-2xl p-3 flex-shrink-0">
              <TicketVerificationMatrix code={bookingCode} />
              <span className="font-mono text-[11px] font-bold text-gray-700 mt-1.5">
                {bookingCode}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

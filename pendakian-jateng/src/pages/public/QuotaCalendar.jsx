import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, Mountain,
  MapPin, Clock, Users, ArrowRight, Filter, CheckCircle2,
  AlertTriangle, XCircle, Compass
} from 'lucide-react';
import { mountains, trails, schedules as initSchedules } from '../../data/dummyData';
import { getStorage } from '../../utils/storage';
import { formatRupiah } from '../../utils/format';

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const toDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatFullDateId = (dateKey) => {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const getQuotaStatus = (quota, used) => {
  const remaining = Math.max(0, quota - used);
  if (remaining === 0) return 'Penuh';
  if (remaining <= Math.max(10, Math.floor(quota * 0.2))) return 'Menipis';
  return 'Tersedia';
};

export default function QuotaCalendar() {
  const now = new Date();
  const todayKey = toDateKey(now);

  const [currentMonth, setCurrentMonth] = useState(
    () => new Date(now.getFullYear(), now.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState(null);
  const [mountainFilter, setMountainFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const detailPanelRef = useRef(null);

  const allSchedules = useMemo(() => getStorage('schedules', initSchedules), []);

  // Gabungkan data schedule + trail + mountain
  const enrichedSchedules = useMemo(() => {
    return allSchedules
      .map((s) => {
        const trail = trails.find((t) => t.id === s.trailId);
        if (!trail) return null;
        const mountain = mountains.find((m) => m.id === trail.mountainId);
        if (!mountain) return null;

        const remaining = Math.max(0, s.quota - s.used);
        const status = getQuotaStatus(s.quota, s.used);

        return {
          ...s,
          trail,
          mountain,
          remaining,
          status,
        };
      })
      .filter(Boolean);
  }, [allSchedules]);

  // Terapkan filter gunung & status
  const filteredSchedules = useMemo(() => {
    return enrichedSchedules.filter((item) => {
      const matchMountain = !mountainFilter || item.mountain.id === mountainFilter;
      const matchStatus = !statusFilter || item.status === statusFilter;
      return matchMountain && matchStatus;
    });
  }, [enrichedSchedules, mountainFilter, statusFilter]);

  // Kelompokkan berdasarkan tanggal (YYYY-MM-DD)
  const schedulesByDate = useMemo(() => {
    const map = {};
    for (const item of filteredSchedules) {
      if (!map[item.date]) map[item.date] = [];
      map[item.date].push(item);
    }
    Object.values(map).forEach((list) =>
      list.sort((a, b) => b.remaining - a.remaining)
    );
    return map;
  }, [filteredSchedules]);

  // Bangun grid kalender bulan aktif (42 sel / 6 minggu atau 35 sel)
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, month, day);
      cells.push({
        day,
        dateKey: toDateKey(dateObj),
      });
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    return cells;
  }, [currentMonth]);

  const selectedItems = selectedDate ? schedulesByDate[selectedDate] || [] : [];

  const selectedSummary = useMemo(() => {
    return selectedItems.reduce(
      (acc, item) => {
        acc.totalQuota += item.quota;
        acc.totalUsed += item.used;
        acc.totalRemaining += item.remaining;
        return acc;
      },
      { totalQuota: 0, totalUsed: 0, totalRemaining: 0 }
    );
  }, [selectedItems]);

  // Cari tanggal terdekat yang memiliki kuota sesuai filter
  const nearestAvailableDate = useMemo(() => {
    const dates = Object.keys(schedulesByDate)
      .filter((d) => d >= todayKey)
      .sort();
    return dates[0] || null;
  }, [schedulesByDate, todayKey]);

  const handlePrevMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    );
  };

  const handleSelectDate = (dateKey) => {
    setSelectedDate(dateKey);
    const [y, m] = dateKey.split('-').map(Number);
    if (
      y !== currentMonth.getFullYear() ||
      m - 1 !== currentMonth.getMonth()
    ) {
      setCurrentMonth(new Date(y, m - 1, 1));
    }
    if (window.innerWidth < 1024 && detailPanelRef.current) {
      setTimeout(() => {
        detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  };

  const getDaySummaryStatus = (items) => {
    if (!items || items.length === 0) return null;
    const totalRemaining = items.reduce((sum, i) => sum + i.remaining, 0);
    if (totalRemaining === 0) return 'Penuh';
    const hasTersedia = items.some((i) => i.status === 'Tersedia');
    return hasTersedia ? 'Tersedia' : 'Menipis';
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-16">
      {/* Header Banner */}
      <section className="bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 text-white py-12 md:py-14">
        <div className="max-w-7xl mx-auto px-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-primary-100 text-xs font-bold uppercase tracking-wider mb-3">
            <CalendarIcon size={14} /> Kalender Kuota Resmi
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Info Kuota Pendakian Jawa Tengah
          </h1>
          <p className="mt-2 text-primary-100 text-base md:text-lg max-w-2xl">
            Pilih tanggal pada kalender di bawah untuk melihat daftar gunung, jalur pendakian, dan sisa kuota yang tersedia.
          </p>

          {/* Filter Bar */}
          <div className="mt-7 bg-white rounded-2xl p-4 shadow-xl text-gray-800 grid sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] gap-3 items-center">
            <div className="flex items-center gap-2">
              <Mountain size={18} className="text-primary-600 flex-shrink-0" />
              <select
                value={mountainFilter}
                onChange={(e) => setMountainFilter(e.target.value)}
                className="input-field"
                aria-label="Filter Gunung"
              >
                <option value="">Semua Gunung (9 Destinasi)</option>
                {mountains.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.height} mdpl)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <Filter size={18} className="text-primary-600 flex-shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field"
                aria-label="Filter Status Kuota"
              >
                <option value="">Semua Status Kuota</option>
                <option value="Tersedia">Tersedia</option>
                <option value="Menipis">Kuota Menipis</option>
                <option value="Penuh">Kuota Penuh</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setMountainFilter('');
                setStatusFilter('');
              }}
              className="btn-secondary text-sm whitespace-nowrap cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        </div>
      </section>

      {/* Main Content: Kalender + Panel Detail Kuota */}
      <div className="max-w-7xl mx-auto px-4 mt-8">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* KOLOM KIRI: KALENDER */}
          <div className="lg:col-span-7 bg-white rounded-3xl shadow-sm border border-gray-100 p-5 sm:p-7">
            {/* Navigasi Bulan */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900">
                  {MONTH_NAMES[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                  Klik tanggal untuk menampilkan daftar kuota pendakian
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                    handleSelectDate(todayKey);
                  }}
                  className="px-3 py-1.5 text-xs font-bold rounded-lg bg-primary-50 text-primary-700 hover:bg-primary-100 transition-colors cursor-pointer"
                >
                  Hari Ini
                </button>
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 transition-colors cursor-pointer"
                  aria-label="Bulan sebelumnya"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 transition-colors cursor-pointer"
                  aria-label="Bulan berikutnya"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            {/* Header Nama Hari */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mb-2">
              {DAY_NAMES.map((dayName, idx) => (
                <div
                  key={dayName}
                  className={`text-center text-xs font-bold py-2 uppercase tracking-wider ${
                    idx === 0 ? 'text-red-500' : 'text-gray-500'
                  }`}
                >
                  {dayName}
                </div>
              ))}
            </div>

            {/* Grid Tanggal */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {calendarDays.map((cell, index) => {
                if (!cell) {
                  return <div key={`empty-${index}`} className="h-16 sm:h-24 rounded-2xl bg-gray-50/50" />;
                }

                const items = schedulesByDate[cell.dateKey] || [];
                const dayStatus = getDaySummaryStatus(items);
                const totalRemaining = items.reduce((sum, i) => sum + i.remaining, 0);
                const isSelected = selectedDate === cell.dateKey;
                const isToday = cell.dateKey === todayKey;
                const isPast = cell.dateKey < todayKey;

                const statusStyles = {
                  Tersedia: {
                    dot: 'bg-emerald-500',
                    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    border: 'hover:border-emerald-300',
                  },
                  Menipis: {
                    dot: 'bg-amber-500',
                    pill: 'bg-amber-50 text-amber-700 border-amber-200',
                    border: 'hover:border-amber-300',
                  },
                  Penuh: {
                    dot: 'bg-red-500',
                    pill: 'bg-red-50 text-red-700 border-red-200',
                    border: 'hover:border-red-300',
                  },
                };

                const style = dayStatus ? statusStyles[dayStatus] : null;

                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => handleSelectDate(cell.dateKey)}
                    className={`relative h-16 sm:h-24 rounded-2xl p-1.5 sm:p-2.5 text-left border transition-all flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? 'border-primary-600 ring-2 ring-primary-500/40 bg-primary-50/70 shadow-sm'
                        : items.length > 0
                        ? `border-gray-200 bg-white ${style?.border || ''} hover:shadow-sm`
                        : 'border-gray-100 bg-gray-50/70 hover:border-gray-200'
                    } ${isPast && !isSelected ? 'opacity-60' : ''}`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`text-xs sm:text-sm font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                          isToday
                            ? 'bg-primary-600 text-white'
                            : isSelected
                            ? 'text-primary-800'
                            : 'text-gray-800'
                        }`}
                      >
                        {cell.day}
                      </span>

                      {dayStatus && (
                        <span
                          className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${style.dot}`}
                          title={`Status: ${dayStatus}`}
                        />
                      )}
                    </div>

                    {items.length > 0 ? (
                      <div className="w-full">
                        <div
                          className={`hidden sm:inline-flex items-center justify-center text-[11px] font-bold px-2 py-0.5 rounded-md border w-full truncate ${style.pill}`}
                        >
                          {totalRemaining > 0 ? `${totalRemaining} sisa` : 'Penuh'}
                        </div>
                        <p className="hidden sm:block text-[10px] text-gray-500 mt-1 text-center truncate">
                          {items.length} jalur
                        </p>
                        <span className="sm:hidden block text-[10px] font-bold text-gray-700 text-center">
                          {totalRemaining > 0 ? totalRemaining : '0'}
                        </span>
                      </div>
                    ) : (
                      <span className="hidden sm:block text-[10px] text-gray-400 text-center">
                        —
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legenda Status */}
            <div className="mt-6 pt-5 border-t border-gray-100 flex flex-wrap items-center gap-4 sm:gap-6 text-xs sm:text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span>Tersedia</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-500" />
                <span>Menipis</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500" />
                <span>Penuh</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-primary-600" />
                <span>Hari Ini</span>
              </div>
            </div>
          </div>

          {/* KOLOM KANAN: DAFTAR / INFO KUOTA TANGGAL TERPILIH */}
          <div
            ref={detailPanelRef}
            className="lg:col-span-5 bg-white rounded-3xl shadow-sm border border-gray-100 p-5 sm:p-7"
          >
            {!selectedDate ? (
              <div className="text-center py-12 px-4">
                <div className="w-16 h-16 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center mx-auto mb-4">
                  <CalendarIcon size={32} />
                </div>
                <h3 className="text-xl font-extrabold text-gray-900">
                  Pilih Tanggal di Kalender
                </h3>
                <p className="text-sm text-gray-500 mt-2 max-w-sm mx-auto leading-relaxed">
                  Klik tanggal mana saja pada kalender di samping untuk menampilkan daftar gunung, jalur, serta info sisa kuota pendakian secara detail.
                </p>
                {nearestAvailableDate && (
                  <button
                    type="button"
                    onClick={() => handleSelectDate(nearestAvailableDate)}
                    className="btn-primary mt-6 inline-flex items-center gap-2 text-sm cursor-pointer"
                  >
                    Lihat Kuota Terdekat ({formatFullDateId(nearestAvailableDate)})
                    <ArrowRight size={16} />
                  </button>
                )}
              </div>
            ) : (
              <div>
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-gray-100">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-primary-700">
                      Info Kuota Tanggal Terpilih
                    </p>
                    <h3 className="text-xl font-extrabold text-gray-900 mt-1">
                      {formatFullDateId(selectedDate)}
                    </h3>
                  </div>
                  <span className="bg-primary-50 text-primary-800 text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap">
                    {selectedItems.length} Jalur
                  </span>
                </div>

                {selectedItems.length === 0 ? (
                  <div className="text-center py-10 px-3">
                    <Compass size={36} className="text-gray-300 mx-auto mb-3" />
                    <p className="font-bold text-gray-700">
                      Belum ada jadwal kuota pada tanggal ini
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      Silakan pilih tanggal lain yang bertanda titik status di kalender atau ubah filter gunung.
                    </p>
                    {nearestAvailableDate && (
                      <button
                        type="button"
                        onClick={() => handleSelectDate(nearestAvailableDate)}
                        className="btn-secondary mt-5 text-sm inline-flex items-center gap-2 cursor-pointer"
                      >
                        Ke Tanggal Tersedia Terdekat <ArrowRight size={15} />
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    {/* Ringkasan Angka */}
                    <div className="grid grid-cols-3 gap-2.5 my-5">
                      <div className="bg-gray-50 rounded-2xl p-3 text-center border border-gray-100">
                        <p className="text-[11px] font-medium text-gray-500">Total Kuota</p>
                        <p className="text-lg font-extrabold text-gray-900 mt-0.5">
                          {selectedSummary.totalQuota}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-2xl p-3 text-center border border-gray-100">
                        <p className="text-[11px] font-medium text-gray-500">Terisi</p>
                        <p className="text-lg font-extrabold text-gray-700 mt-0.5">
                          {selectedSummary.totalUsed}
                        </p>
                      </div>
                      <div className="bg-primary-50 rounded-2xl p-3 text-center border border-primary-100">
                        <p className="text-[11px] font-semibold text-primary-700">Sisa Kuota</p>
                        <p className="text-lg font-extrabold text-primary-800 mt-0.5">
                          {selectedSummary.totalRemaining}
                        </p>
                      </div>
                    </div>

                    {/* Daftar Kuota per Gunung / Jalur */}
                    <div className="space-y-4 max-h-[620px] overflow-y-auto pr-1">
                      {selectedItems.map((item) => {
                        const pct = item.quota > 0
                          ? Math.min(100, Math.round((item.used / item.quota) * 100))
                          : 0;

                        const badgeMap = {
                          Tersedia: {
                            cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                            bar: 'bg-emerald-500',
                            icon: CheckCircle2,
                          },
                          Menipis: {
                            cls: 'bg-amber-50 text-amber-700 border-amber-200',
                            bar: 'bg-amber-500',
                            icon: AlertTriangle,
                          },
                          Penuh: {
                            cls: 'bg-red-50 text-red-700 border-red-200',
                            bar: 'bg-red-500',
                            icon: XCircle,
                          },
                        };

                        const badge = badgeMap[item.status];
                        const StatusIcon = badge.icon;

                        return (
                          <div
                            key={item.id}
                            className="rounded-2xl border border-gray-200 p-4 hover:border-primary-300 hover:shadow-md transition-all bg-white"
                          >
                            <div className="flex gap-3.5 items-start">
                              <img
                                src={item.mountain.image}
                                alt={item.mountain.name}
                                className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <h4 className="font-bold text-gray-900 leading-snug">
                                      {item.mountain.name}
                                    </h4>
                                    <p className="text-xs font-semibold text-primary-700 mt-0.5">
                                      {item.trail.name}
                                    </p>
                                  </div>
                                  <span
                                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border flex-shrink-0 ${badge.cls}`}
                                  >
                                    <StatusIcon size={12} /> {item.status}
                                  </span>
                                </div>

                                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500 mt-2">
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin size={12} /> {item.trail.basecamp}
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <Clock size={12} /> {item.trail.duration}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Progress Bar Kuota */}
                            <div className="mt-3.5">
                              <div className="flex items-center justify-between text-xs mb-1.5">
                                <span className="text-gray-500 inline-flex items-center gap-1">
                                  <Users size={12} /> Terisi {item.used} / {item.quota} pendaki
                                </span>
                                <span
                                  className={`font-extrabold ${
                                    item.remaining > 0 ? 'text-primary-700' : 'text-red-600'
                                  }`}
                                >
                                  Sisa: {item.remaining}
                                </span>
                              </div>
                              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${badge.bar}`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>

                            {/* Harga & Tombol Aksi */}
                            <div className="mt-3.5 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                              <div className="text-xs text-gray-600">
                                <span>Tektok </span>
                                <strong className="text-gray-900">
                                  {formatRupiah(item.mountain.price?.tektok || 0)}
                                </strong>
                                <span className="mx-1.5 text-gray-300">|</span>
                                <span>Camp </span>
                                <strong className="text-gray-900">
                                  {formatRupiah(item.mountain.price?.camp || 0)}
                                </strong>
                              </div>

                              <div className="flex items-center gap-2">
                                <Link
                                  to={`/gunung/${item.mountain.id}`}
                                  className="text-xs font-bold text-gray-600 hover:text-primary-700 px-2.5 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                  Detail
                                </Link>
                                {item.remaining > 0 ? (
                                  <Link
                                    to={`/pesan/${item.mountain.id}/${item.trail.id}`}
                                    className="btn-primary text-xs px-3 py-1.5 inline-flex items-center gap-1"
                                  >
                                    Pesan <ArrowRight size={13} />
                                  </Link>
                                ) : (
                                  <span className="text-xs font-bold bg-gray-100 text-gray-400 px-3 py-1.5 rounded-lg cursor-not-allowed">
                                    Penuh
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CloudSun, Sun, Cloud, CloudRain, CloudLightning, CloudFog,
  Droplets, Wind, Eye, Thermometer, MapPin, RefreshCw, ArrowRight,
  ShieldCheck, AlertTriangle, CalendarDays, Compass, ExternalLink
} from 'lucide-react';
import { mountains } from '../../data/dummyData';
import SearchBar from '../../components/SearchBar';
import {
  MOUNTAIN_BMKG_REGIONS,
  fetchMountainBmkgWeather,
  estimateSummitTemp,
  getHikingWeatherAdvisory,
  pickClosestCurrentSlot,
} from '../../utils/bmkgWeather';

const WeatherSymbol = ({ desc, imageUrl, size = 28 }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={desc || 'Cuaca'}
        onError={() => setImgFailed(true)}
        className="object-contain flex-shrink-0"
        style={{ width: size + 8, height: size + 8 }}
      />
    );
  }

  const d = (desc || '').toLowerCase();
  if (d.includes('petir')) return <CloudLightning size={size} className="text-amber-500 flex-shrink-0" />;
  if (d.includes('hujan')) return <CloudRain size={size} className="text-sky-600 flex-shrink-0" />;
  if (d.includes('kabut') || d.includes('kabur')) return <CloudFog size={size} className="text-slate-500 flex-shrink-0" />;
  if (d.includes('berawan')) return <CloudSun size={size} className="text-amber-500 flex-shrink-0" />;
  if (d.includes('cerah')) return <Sun size={size} className="text-amber-500 flex-shrink-0" />;
  return <Cloud size={size} className="text-slate-500 flex-shrink-0" />;
};

const formatSlotHour = (localDatetime) => {
  if (!localDatetime) return '-';
  const timePart = localDatetime.split(' ')[1] || '';
  return timePart ? `${timePart.slice(0, 5)} WIB` : localDatetime;
};

const formatDayTab = (daySlots, index) => {
  const first = daySlots?.[0]?.local_datetime;
  if (!first) return `Hari ${index + 1}`;
  const datePart = first.split(' ')[0];
  const [y, m, d] = datePart.split('-').map(Number);
  if (!y || !m || !d) return `Hari ${index + 1}`;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
};

export default function WeatherInfo() {
  const [weatherMap, setWeatherMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedMountainId, setSelectedMountainId] = useState(mountains[0]?.id || 'm1');
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [query, setQuery] = useState('');
  const detailRef = useRef(null);

  const loadAllWeather = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) setRefreshing(true);
    else setLoading(true);

    const results = await Promise.all(
      mountains.map(async (m) => {
        const data = await fetchMountainBmkgWeather(m, { forceRefresh });
        return [m.id, data];
      })
    );

    setWeatherMap(Object.fromEntries(results));
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    loadAllWeather(false);
  }, [loadAllWeather]);

  const filteredMountains = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return mountains;
    return mountains.filter((m) => {
      const reg = MOUNTAIN_BMKG_REGIONS[m.id];
      return (
        m.name.toLowerCase().includes(q) ||
        m.location.toLowerCase().includes(q) ||
        reg?.kecamatan?.toLowerCase().includes(q) ||
        reg?.kotkab?.toLowerCase().includes(q) ||
        reg?.desa?.toLowerCase().includes(q)
      );
    });
  }, [query]);

  const liveCount = useMemo(
    () => Object.values(weatherMap).filter((w) => w?.source === 'bmkg').length,
    [weatherMap]
  );

  const selectedMountain =
    mountains.find((m) => m.id === selectedMountainId) || mountains[0];
  const selectedRegion = MOUNTAIN_BMKG_REGIONS[selectedMountain.id];
  const selectedWeather = weatherMap[selectedMountain.id];
  const selectedDays = selectedWeather?.days || [];
  const activeDaySlots = selectedDays[selectedDayIdx] || selectedDays[0] || [];
  const currentSlot = pickClosestCurrentSlot(selectedDays);
  const advisory = getHikingWeatherAdvisory(currentSlot);
  const summitTemp = currentSlot
    ? estimateSummitTemp(
        Number(currentSlot.t),
        selectedMountain.height,
        selectedRegion?.basecampElevation
      )
    : null;

  const handleSelectMountain = (id) => {
    setSelectedMountainId(id);
    setSelectedDayIdx(0);
    if (window.innerWidth < 1024 && detailRef.current) {
      setTimeout(() => {
        detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-16">
      {/* Header */}
      <section className="bg-gradient-to-br from-primary-900 via-primary-800 to-emerald-700 text-white py-12 md:py-14">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-primary-100 text-xs font-bold uppercase tracking-wider mb-3">
                <CloudSun size={14} /> Prakiraan Resmi BMKG (ADM4 Wilayah Gunung)
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                Info Cuaca Daerah Gunung Jawa Tengah
              </h1>
              <p className="mt-2 text-primary-100 text-base md:text-lg max-w-2xl">
                Pantau prakiraan cuaca per 3 jam dari BMKG di wilayah kecamatan/basecamp setiap gunung lengkap dengan estimasi suhu puncak sebelum mendaki.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border ${
                  liveCount > 0
                    ? 'bg-emerald-500/20 border-emerald-300/40 text-emerald-100'
                    : 'bg-amber-500/20 border-amber-300/40 text-amber-100'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    liveCount > 0 ? 'bg-emerald-400 animate-pulse' : 'bg-amber-300'
                  }`}
                />
                {loading
                  ? 'Mengambil data BMKG...'
                  : liveCount > 0
                  ? `Terhubung BMKG (${liveCount}/${mountains.length} wilayah)`
                  : 'Mode Referensi Offline (API BMKG tidak terjangkau)'}
              </span>

              <button
                type="button"
                onClick={() => loadAllWeather(true)}
                disabled={refreshing}
                className="inline-flex items-center gap-2 bg-white text-primary-800 hover:bg-primary-50 font-bold text-sm px-4 py-2.5 rounded-xl shadow transition-colors cursor-pointer disabled:opacity-60"
              >
                <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
                {refreshing ? 'Memperbarui...' : 'Perbarui Data'}
              </button>
            </div>
          </div>

          {/* Pencarian */}
          <div className="mt-7 bg-white rounded-2xl p-3.5 shadow-xl text-gray-800">
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Cari nama gunung, kecamatan, atau kabupaten (mis. Selo, Kejajar, Wonosobo)..."
            />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 mt-8">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* KOLOM KIRI: DAFTAR 9 DAERAH GUNUNG */}
          <div className="lg:col-span-5 space-y-3.5">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-extrabold text-lg text-gray-900">
                Pilih Daerah Gunung ({filteredMountains.length})
              </h2>
              <span className="text-xs text-gray-500">Klik kartu untuk detail 3 hari</span>
            </div>

            {filteredMountains.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-gray-100 text-gray-500 text-sm">
                Daerah gunung tidak ditemukan. Coba kata kunci lain.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredMountains.map((m) => {
                  const reg = MOUNTAIN_BMKG_REGIONS[m.id];
                  const w = weatherMap[m.id];
                  const slot = pickClosestCurrentSlot(w?.days);
                  const adv = getHikingWeatherAdvisory(slot);
                  const isActive = m.id === selectedMountain.id;

                  const advBadge = {
                    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    amber: 'bg-amber-50 text-amber-700 border-amber-200',
                    red: 'bg-red-50 text-red-700 border-red-200',
                  }[adv.color];

                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSelectMountain(m.id)}
                      className={`w-full text-left rounded-2xl p-4 border transition-all cursor-pointer flex items-center gap-3.5 ${
                        isActive
                          ? 'bg-primary-50/70 border-primary-600 ring-2 ring-primary-500/30 shadow-md'
                          : 'bg-white border-gray-200 hover:border-primary-300 hover:shadow-sm'
                      }`}
                    >
                      <img
                        src={m.image}
                        alt={m.name}
                        className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                      />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-bold text-gray-900 truncate">{m.name}</h3>
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${advBadge}`}>
                            {adv.level}
                          </span>
                        </div>

                        <p className="text-xs text-gray-500 truncate mt-0.5 flex items-center gap-1">
                          <MapPin size={12} className="text-primary-600 flex-shrink-0" />
                          {w?.lokasi?.kecamatan || reg?.kecamatan}, {w?.lokasi?.kotkab || reg?.kotkab}
                        </p>

                        {loading && !slot ? (
                          <div className="mt-2 h-4 w-36 bg-gray-200 rounded animate-pulse" />
                        ) : slot ? (
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-700">
                            <span className="font-semibold text-gray-900">{slot.weather_desc}</span>
                            <span>•</span>
                            <span className="font-bold text-primary-700">{slot.t}°C</span>
                            <span>•</span>
                            <span>RH {slot.hu}%</span>
                            <span>•</span>
                            <span>{slot.ws} km/j</span>
                          </div>
                        ) : null}
                      </div>

                      {slot && (
                        <div className="flex-shrink-0">
                          <WeatherSymbol desc={slot.weather_desc} imageUrl={slot.image} size={28} />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* KOLOM KANAN: DETAIL PRAKIRAAN BMKG */}
          <div
            ref={detailRef}
            className="lg:col-span-7 bg-white rounded-3xl shadow-sm border border-gray-100 p-5 sm:p-7 lg:sticky lg:top-24"
          >
            {/* Header Gunung Terpilih */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-100">
              <div className="flex items-center gap-4">
                <img
                  src={selectedMountain.image}
                  alt={selectedMountain.name}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover flex-shrink-0"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl font-extrabold text-gray-900">
                      {selectedMountain.name}
                    </h2>
                    <span className="text-xs font-bold bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full">
                      {selectedMountain.height} mdpl
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1 flex items-center gap-1.5">
                    <MapPin size={14} className="text-primary-600 flex-shrink-0" />
                    Wilayah BMKG: {selectedWeather?.lokasi?.desa || selectedRegion?.desa},{' '}
                    {selectedWeather?.lokasi?.kecamatan || selectedRegion?.kecamatan},{' '}
                    {selectedWeather?.lokasi?.kotkab || selectedRegion?.kotkab}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Kode Wilayah ADM4: <span className="font-mono font-semibold text-gray-600">{selectedRegion?.adm4}</span>
                    {selectedWeather?.source === 'bmkg' ? ' • Sumber: API Publik BMKG' : ' • Sumber: Referensi Offline'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-center">
                <Link
                  to="/kuota"
                  className="btn-secondary text-xs px-3.5 py-2 whitespace-nowrap"
                >
                  Cek Kuota
                </Link>
                <Link
                  to={`/gunung/${selectedMountain.id}`}
                  className="btn-primary text-xs px-3.5 py-2 inline-flex items-center gap-1 whitespace-nowrap"
                >
                  Pesan Tiket <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            {/* Ringkasan Kondisi Saat Ini */}
            {currentSlot && (
              <div className="mt-6 grid sm:grid-cols-12 gap-4">
                <div className="sm:col-span-7 bg-gradient-to-br from-primary-700 to-emerald-600 text-white rounded-2xl p-5 flex items-center justify-between gap-4 shadow-md">
                  <div>
                    <p className="text-xs uppercase tracking-wider font-bold text-primary-100">
                      Prakiraan Terdekat ({formatSlotHour(currentSlot.local_datetime)})
                    </p>
                    <div className="flex items-baseline gap-3 mt-1">
                      <span className="text-4xl font-extrabold">{currentSlot.t}°C</span>
                      <span className="text-sm font-semibold text-primary-100">
                        {currentSlot.weather_desc}
                      </span>
                    </div>
                    {summitTemp !== null && (
                      <p className="mt-2 text-xs bg-white/15 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg">
                        <Thermometer size={13} />
                        Estimasi suhu puncak ({selectedMountain.height} mdpl):{' '}
                        <strong>~{summitTemp}°C</strong>
                      </p>
                    )}
                  </div>
                  <WeatherSymbol desc={currentSlot.weather_desc} imageUrl={currentSlot.image} size={52} />
                </div>

                <div
                  className={`sm:col-span-5 rounded-2xl p-5 border flex flex-col justify-between ${
                    advisory.color === 'emerald'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : advisory.color === 'amber'
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-red-50 border-red-200 text-red-900'
                  }`}
                >
                  <div className="flex items-center gap-2 font-extrabold text-sm">
                    {advisory.color === 'emerald' ? (
                      <ShieldCheck size={18} className="text-emerald-600" />
                    ) : (
                      <AlertTriangle size={18} className={advisory.color === 'amber' ? 'text-amber-600' : 'text-red-600'} />
                    )}
                    Status Pendakian: {advisory.level}
                  </div>
                  <p className="text-xs leading-relaxed mt-2 opacity-90">{advisory.summary}</p>
                  <div className="mt-3 pt-2.5 border-t border-black/10 grid grid-cols-3 gap-2 text-[11px] font-semibold">
                    <span className="flex items-center gap-1">
                      <Droplets size={12} /> {currentSlot.hu}%
                    </span>
                    <span className="flex items-center gap-1">
                      <Wind size={12} /> {currentSlot.ws} km/j
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye size={12} /> {currentSlot.vs_text || '> 10 km'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Tabs Hari Prakiraan */}
            <div className="mt-7">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h3 className="font-extrabold text-gray-900 flex items-center gap-2 text-base">
                  <CalendarDays size={18} className="text-primary-600" />
                  Prakiraan Per 3 Jam
                </h3>

                <div className="flex gap-2">
                  {selectedDays.map((daySlots, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedDayIdx(idx)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        selectedDayIdx === idx
                          ? 'bg-primary-600 text-white shadow-sm'
                          : 'bg-gray-100 text-gray-600 hover:bg-primary-50 hover:text-primary-700'
                      }`}
                    >
                      {formatDayTab(daySlots, idx)}
                    </button>
                  ))}
                </div>
              </div>

              {loading && activeDaySlots.length === 0 ? (
                <div className="grid sm:grid-cols-2 gap-3">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="h-28 rounded-2xl bg-gray-100 animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3.5">
                  {activeDaySlots.map((slot, sIdx) => {
                    const slotSummit = estimateSummitTemp(
                      Number(slot.t),
                      selectedMountain.height,
                      selectedRegion?.basecampElevation
                    );
                    return (
                      <div
                        key={sIdx}
                        className="rounded-2xl border border-gray-200 p-4 hover:border-primary-300 transition-colors bg-gray-50/40"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-bold text-primary-700">
                              {formatSlotHour(slot.local_datetime)}
                            </p>
                            <p className="font-bold text-gray-900 text-sm mt-0.5">
                              {slot.weather_desc}
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <div className="text-right">
                              <p className="text-xl font-extrabold text-gray-900">{slot.t}°C</p>
                              {slotSummit !== null && (
                                <p className="text-[11px] text-gray-500">Puncak ~{slotSummit}°C</p>
                              )}
                            </div>
                            <WeatherSymbol desc={slot.weather_desc} imageUrl={slot.image} size={28} />
                          </div>
                        </div>

                        <div className="mt-3 pt-3 border-t border-gray-200/70 grid grid-cols-2 gap-y-1.5 gap-x-3 text-xs text-gray-600">
                          <span className="flex items-center gap-1.5">
                            <Droplets size={13} className="text-sky-600" />
                            Kelembapan: <strong>{slot.hu}%</strong>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Wind size={13} className="text-emerald-600" />
                            Angin: <strong>{slot.ws} km/j ({slot.wd})</strong>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Cloud size={13} className="text-slate-500" />
                            Tutupan Awan: <strong>{slot.tcc}%</strong>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Compass size={13} className="text-amber-600" />
                            Curah Hujan: <strong>{slot.tp ?? 0} mm</strong>
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer Sumber Data BMKG */}
            <div className="mt-6 pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
              <span>
                Catatan: Estimasi suhu puncak dihitung dengan penurunan ~0,6°C per 100 m dari elevasi basecamp.
              </span>
              <a
                href="https://www.bmkg.go.id/cuaca/prakiraan-cuaca"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-primary-700 font-bold hover:underline"
              >
                Portal Resmi BMKG <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

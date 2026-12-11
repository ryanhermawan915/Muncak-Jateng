// Pemetaan kode wilayah resmi Kemendagri (ADM4) untuk API Publik BMKG
// Endpoint: https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4={adm4}
export const MOUNTAIN_BMKG_REGIONS = {
  m1: {
    adm4: '33.09.01.2007',
    desa: 'Selo',
    kecamatan: 'Kec. Selo',
    kotkab: 'Kab. Boyolali',
    basecampElevation: 1550,
  },
  m2: {
    adm4: '33.23.17.2001',
    desa: 'Kledung',
    kecamatan: 'Kec. Kledung',
    kotkab: 'Kab. Temanggung',
    basecampElevation: 1400,
  },
  m3: {
    adm4: '33.03.10.2006',
    desa: 'Karangreja',
    kecamatan: 'Kec. Karangreja',
    kotkab: 'Kab. Purbalingga',
    basecampElevation: 1100,
  },
  m4: {
    adm4: '33.13.06.1004',
    desa: 'Tawangmangu',
    kecamatan: 'Kec. Tawangmangu',
    kotkab: 'Kab. Karanganyar',
    basecampElevation: 1200,
  },
  m5: {
    adm4: '33.07.13.1008',
    desa: 'Kejajar',
    kecamatan: 'Kec. Kejajar',
    kotkab: 'Kab. Wonosobo',
    basecampElevation: 1450,
  },
  m6: {
    adm4: '33.07.12.1005',
    desa: 'Garung',
    kecamatan: 'Kec. Garung',
    kotkab: 'Kab. Wonosobo',
    basecampElevation: 1250,
  },
  m7: {
    adm4: '33.08.17.2001',
    desa: 'Ngablak',
    kecamatan: 'Kec. Ngablak',
    kotkab: 'Kab. Magelang',
    basecampElevation: 1150,
  },
  m8: {
    adm4: '33.07.08.1008',
    desa: 'Kertek',
    kecamatan: 'Kec. Kertek',
    kotkab: 'Kab. Wonosobo',
    basecampElevation: 1100,
  },
  m9: {
    adm4: '33.22.20.1001',
    desa: 'Bandungan',
    kecamatan: 'Kec. Bandungan',
    kotkab: 'Kab. Semarang',
    basecampElevation: 950,
  },
};

const CACHE_PREFIX = 'bmkg_weather_v1_';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 menit

const toLocalIsoLike = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:00:00`;
};

const buildFallbackForecast = (mountain, region) => {
  const baseTempMap = {
    m1: 18,
    m2: 19,
    m3: 20,
    m4: 19,
    m5: 17,
    m6: 19,
    m7: 21,
    m8: 20,
    m9: 22,
  };
  const baseTemp = baseTempMap[mountain.id] ?? 19;
  const slotsPerDay = [
    { hour: 7, offsetTemp: -2, desc: 'Cerah Berawan', hu: 82, tcc: 35, tp: 0, ws: 8, wd: 'SE', vs: '> 10 km' },
    { hour: 10, offsetTemp: 2, desc: 'Cerah', hu: 68, tcc: 25, tp: 0, ws: 11, wd: 'E', vs: '> 10 km' },
    { hour: 13, offsetTemp: 4, desc: 'Berawan', hu: 72, tcc: 65, tp: 0.4, ws: 14, wd: 'NE', vs: '8 km' },
    { hour: 16, offsetTemp: 1, desc: 'Hujan Ringan', hu: 86, tcc: 85, tp: 2.1, ws: 12, wd: 'N', vs: '5 km' },
    { hour: 19, offsetTemp: -2, desc: 'Berawan Tebal', hu: 90, tcc: 80, tp: 0.5, ws: 9, wd: 'NW', vs: '6 km' },
    { hour: 22, offsetTemp: -4, desc: 'Udara Kabur', hu: 92, tcc: 60, tp: 0, ws: 7, wd: 'W', vs: '4 km' },
  ];

  const today = new Date();
  const days = [0, 1, 2].map((dayOffset) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + dayOffset);
    return slotsPerDay.map((slot, idx) => {
      const slotDate = new Date(d.getFullYear(), d.getMonth(), d.getDate(), slot.hour, 0, 0);
      // Variasi kecil antar gunung & hari agar realistis saat fallback offline
      const altDesc =
        mountain.weather === 'Kabut' && idx === 3
          ? 'Hujan Sedang'
          : dayOffset === 1 && idx === 3
          ? 'Berawan'
          : slot.desc;
      return {
        local_datetime: toLocalIsoLike(slotDate),
        t: baseTemp + slot.offsetTemp - (dayOffset === 2 ? 1 : 0),
        hu: Math.min(98, slot.hu + (mountain.weather === 'Kabut' ? 4 : 0)),
        tcc: slot.tcc,
        tp: altDesc.includes('Hujan') ? slot.tp : 0,
        weather_desc: altDesc,
        ws: slot.ws + (mountain.height > 3000 ? 4 : 0),
        wd: slot.wd,
        vs_text: slot.vs,
        image: '',
      };
    });
  });

  return {
    source: 'fallback',
    fetchedAt: new Date().toISOString(),
    lokasi: {
      adm4: region.adm4,
      provinsi: 'Jawa Tengah',
      kotkab: region.kotkab,
      kecamatan: region.kecamatan,
      desa: region.desa,
    },
    days,
  };
};

const normalizeBmkgDays = (rawJson) => {
  const lokasi = rawJson?.lokasi || rawJson?.data?.[0]?.lokasi || {};
  const cuacaBlocks = rawJson?.data?.[0]?.cuaca;
  if (!Array.isArray(cuacaBlocks) || cuacaBlocks.length === 0) {
    return null;
  }

  // BMKG mengembalikan array bersarang per hari: [[slot, ...], [slot, ...]]
  const days = cuacaBlocks
    .map((dayArr) => (Array.isArray(dayArr) ? dayArr : []))
    .filter((dayArr) => dayArr.length > 0);

  if (days.length === 0) return null;

  return {
    source: 'bmkg',
    fetchedAt: new Date().toISOString(),
    lokasi: {
      adm4: lokasi.adm4 || '',
      provinsi: lokasi.provinsi || 'Jawa Tengah',
      kotkab: lokasi.kotkab || '',
      kecamatan: lokasi.kecamatan || '',
      desa: lokasi.desa || '',
      lat: lokasi.lat,
      lon: lokasi.lon,
    },
    days,
  };
};

export const fetchMountainBmkgWeather = async (mountain, { forceRefresh = false } = {}) => {
  const region = MOUNTAIN_BMKG_REGIONS[mountain.id];
  if (!region) {
    return buildFallbackForecast(mountain, {
      adm4: '-',
      desa: mountain.location,
      kecamatan: '-',
      kotkab: mountain.location,
      basecampElevation: 1200,
    });
  }

  const cacheKey = `${CACHE_PREFIX}${region.adm4}`;
  if (!forceRefresh) {
    try {
      const cachedRaw = sessionStorage.getItem(cacheKey);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (Date.now() - cached.savedAt < CACHE_TTL_MS && cached.payload?.days?.length) {
          return cached.payload;
        }
      }
    } catch {
      // Abaikan error sessionStorage
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch(
      `https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=${encodeURIComponent(region.adm4)}`,
      { signal: controller.signal }
    );
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const json = await res.json();
    const normalized = normalizeBmkgDays(json);
    if (!normalized) {
      throw new Error('Struktur data BMKG kosong');
    }

    try {
      sessionStorage.setItem(
        cacheKey,
        JSON.stringify({ savedAt: Date.now(), payload: normalized })
      );
    } catch {
      // Abaikan kuota storage penuh
    }

    return normalized;
  } catch {
    clearTimeout(timer);
    return buildFallbackForecast(mountain, region);
  }
};

export const estimateSummitTemp = (regionTemp, mountainHeight, basecampElevation = 1200) => {
  if (typeof regionTemp !== 'number' || Number.isNaN(regionTemp)) return null;
  const diffMeters = Math.max(0, mountainHeight - basecampElevation);
  // Penurunan suhu udara ~0.6°C tiap kenaikan 100 mdpl
  return Math.round(regionTemp - (diffMeters / 100) * 0.6);
};

export const getHikingWeatherAdvisory = (slot) => {
  if (!slot) {
    return { level: 'Kondusif', color: 'emerald', summary: 'Kondisi umumnya mendukung pendakian.' };
  }
  const desc = (slot.weather_desc || '').toLowerCase();
  const rain = Number(slot.tp || 0);
  const wind = Number(slot.ws || 0);

  if (desc.includes('petir') || desc.includes('lebat') || rain >= 5 || wind >= 30) {
    return {
      level: 'Waspada Tinggi',
      color: 'red',
      summary: 'Berpotensi hujan lebat/angin kencang. Pertimbangkan tunda summit.',
    };
  }
  if (desc.includes('hujan') || desc.includes('kabut') || desc.includes('kabur') || rain > 0 || wind >= 20) {
    return {
      level: 'Waspada',
      color: 'amber',
      summary: 'Siapkan jas hujan, jaket windproof, dan perhatikan jarak pandang.',
    };
  }
  return {
    level: 'Kondusif',
    color: 'emerald',
    summary: 'Cuaca cukup bersahabat untuk pendakian dengan perlengkapan standar.',
  };
};

export const pickClosestCurrentSlot = (days) => {
  const allSlots = (days || []).flat();
  if (allSlots.length === 0) return null;

  const nowMs = Date.now();
  let best = allSlots[0];
  let bestDiff = Infinity;

  for (const s of allSlots) {
    const iso = (s.local_datetime || '').replace(' ', 'T');
    const ms = Date.parse(iso);
    if (!Number.isNaN(ms)) {
      const diff = Math.abs(ms - nowMs);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = s;
      }
    }
  }
  return best;
};

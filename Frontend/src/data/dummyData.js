// Import gambar lokal dari src/assets/images/
import merbabuImg from '../assets/images/merbabu.jpg';
import sindoroImg from '../assets/images/gunung sindoro.jpg';
import slametImg from '../assets/images/slamet.jpg';
import lawuImg from '../assets/images/lawu.jpg';
import prauImg from '../assets/images/prau.jpg';
import sumbingImg from '../assets/images/gunung sumbing.jpg';
import andongImg from '../assets/images/andong.jpg';

export const mountains = [
  {
    id: 'm1',
    name: 'Gunung Merbabu',
    location: 'Magelang, Boyolali, Semarang',
    province: 'Jawa Tengah',
    height: 3145,
    difficulty: 'Menengah',
    riskLevel: 'Tinggi',
    grade: 'Grade III',
    weather: 'Cerah Berawan',
    permitPosts: 5,
    status: 'Buka',
    price: { tektok: 45000, camp: 75000 }, // REVISI: Harga diubah jadi objek
    image: merbabuImg,
    description:
      'Gunung Merbabu terkenal dengan sabana luas dan pemandangan matahari terbit yang memukau. Cocok untuk pendaki pemula hingga menengah.',
    facilities: ['Pos Pendaftaran', 'Toilet', 'Warung', 'Area Parkir', 'Mushola'],
    rules: [
      'Wajib membawa surat sehat',
      'Maksimal 4 orang per tenda',
      'Dilarang membuat api unggun sembarangan',
      'Wajib bawa sampah turun',
    ],
  },
  {
    id: 'm2',
    name: 'Gunung Sindoro',
    location: 'Wonosobo, Temanggung',
    province: 'Jawa Tengah',
    height: 3136,
    difficulty: 'Menengah',
    riskLevel: 'Tinggi',
    grade: 'Grade III',
    weather: 'Cerah Berawan',
    permitPosts: 9,
    status: 'Buka',
    price: { tektok: 40000, camp: 65000 }, // REVISI
    image: sindoroImg,
    description:
      'Gunung Sindoro memiliki jalur yang menantang dengan pemandangan kawah yang indah di puncaknya.',
    facilities: ['Pos Pendaftaran', 'Toilet', 'Warung', 'Area Parkir'],
    rules: ['Wajib registrasi online', 'Dilarang mendaki saat hujan deras', 'Bawa jaket tebal'],
  },
  {
    id: 'm3',
    name: 'Gunung Slamet',
    location: 'Purbalingga, Pemalang, Brebes',
    province: 'Jawa Tengah',
    height: 3428,
    difficulty: 'Sulit',
    riskLevel: 'Sangat Tinggi',
    grade: 'Grade IV',
    weather: 'Kabut',
    permitPosts: 4,
    status: 'Buka',
    price: { tektok: 55000, camp: 85000 }, // REVISI
    image: slametImg,
    description:
      'Gunung tertinggi di Jawa Tengah dengan jalur menantang. Diperuntukkan bagi pendaki berpengalaman.',
    facilities: ['Pos Pendaftaran', 'Toilet', 'Area Parkir', 'Pos Evakuasi'],
    rules: [
      'Wajib pengalaman mendaki',
      'Minimal 3 orang per kelompok',
      'Wajib bawa perlengkapan standar',
      'Dilarang mendaki malam hari',
    ],
  },
  {
    id: 'm4',
    name: 'Gunung Lawu',
    location: 'Karanganyar',
    province: 'Jawa Tengah',
    height: 3265,
    difficulty: 'Menengah',
    riskLevel: 'Tinggi',
    grade: 'Grade III',
    weather: 'Berawan',
    permitPosts: 6,
    status: 'Buka',
    price: { tektok: 50000, camp: 80000 }, // REVISI
    image: lawuImg,
    description:
      'Gunung Lawu memiliki nilai sejarah dan budaya dengan jalur Cemoro Sewu yang populer.',
    facilities: ['Pos Pendaftaran', 'Toilet', 'Warung', 'Area Parkir', 'Homestay'],
    rules: ['Wajib registrasi', 'Jaga kelestarian cagar budaya', 'Dilarang memetik flora'],
  },
  {
    id: 'm5',
    name: 'Gunung Prau',
    location: 'Wonosobo, Kendal',
    province: 'Jawa Tengah',
    height: 2565,
    difficulty: 'Mudah',
    riskLevel: 'Rendah',
    grade: 'Grade I',
    weather: 'Cerah',
    permitPosts: 3,
    status: 'Buka',
    price: { tektok: 35000, camp: 60000 }, // REVISI
    image: prauImg,
    description:
      'Gunung Prau terkenal dengan golden sunrise-nya. Sangat cocok untuk pendaki pemula.',
    facilities: ['Pos Pendaftaran', 'Toilet', 'Warung', 'Area Parkir', 'Campground'],
    rules: ['Wajib registrasi', 'Bawa sampah turun', 'Jaga kebersihan area camping'],
  },
  {
    id: 'm6',
    name: 'Gunung Sumbing',
    location: 'Wonosobo, Temanggung',
    province: 'Jawa Tengah',
    height: 3371,
    difficulty: 'Sulit',
    riskLevel: 'Tinggi',
    grade: 'Grade III',
    weather: 'Berawan',
    permitPosts: 15,
    status: 'Buka',
    price: { tektok: 50000, camp: 80000 }, // REVISI
    image: sumbingImg,
    description:
      'Gunung Sumbing memiliki jalur panjang dan menantang, cocok untuk pendaki berpengalaman.',
    facilities: ['Pos Pendaftaran', 'Toilet', 'Warung', 'Area Parkir'],
    rules: ['Wajib registrasi', 'Minimal 3 orang per kelompok', 'Bawa sampah turun'],
  },
  {
    id: 'm7',
    name: 'Gunung Andong',
    location: 'Magelang',
    province: 'Jawa Tengah',
    height: 1726,
    difficulty: 'Mudah',
    riskLevel: 'Rendah',
    grade: 'Grade I',
    weather: 'Cerah',
    permitPosts: 2,
    status: 'Buka',
    price: { tektok: 30000, camp: 50000 }, // REVISI
    image: andongImg,
    description:
      'Gunung Andong terkenal dengan jalur pendek dan pemandangan matahari terbit yang indah. Cocok untuk pendaki pemula.',
    facilities: ['Pos Pendaftaran', 'Toilet', 'Area Parkir', 'Warung'],
    rules: ['Wajib registrasi', 'Bawa sampah turun', 'Dilarang membuat api unggun'],
  },
];

export const trails = [
  { id: 't1', mountainId: 'm1', name: 'Jalur Selo', basecamp: 'Selo, Boyolali', difficulty: 'Menengah', duration: '6-7 jam', quota: 100 },
  { id: 't2', mountainId: 'm1', name: 'Jalur Suwanting', basecamp: 'Magelang', difficulty: 'Menengah', duration: '5-6 jam', quota: 80 },
  { id: 't3', mountainId: 'm2', name: 'Jalur Kledung', basecamp: 'Temanggung', difficulty: 'Menengah', duration: '7-8 jam', quota: 60 },
  { id: 't4', mountainId: 'm3', name: 'Jalur Bambangan', basecamp: 'Purbalingga', difficulty: 'Sulit', duration: '10-12 jam', quota: 50 },
  { id: 't5', mountainId: 'm4', name: 'Jalur Cemoro Sewu', basecamp: 'Magetan', difficulty: 'Menengah', duration: '7-8 jam', quota: 90 },
  { id: 't6', mountainId: 'm5', name: 'Jalur Patak Banteng', basecamp: 'Wonosobo', difficulty: 'Mudah', duration: '4-5 jam', quota: 120 },
  { id: 't7', mountainId: 'm7', name: 'Jalur Sawit', basecamp: 'Magelang', difficulty: 'Mudah', duration: '2-3 jam', quota: 80 },
];

const today = new Date();
const addDays = (d) => {
  const date = new Date(today);
  date.setDate(date.getDate() + d);
  return date.toISOString().split('T')[0];
};

export const schedules = [
  { id: 's1', trailId: 't1', date: addDays(1), quota: 100, used: 20 },
  { id: 's2', trailId: 't1', date: addDays(2), quota: 100, used: 45 },
  { id: 's3', trailId: 't2', date: addDays(1), quota: 80, used: 30 },
  { id: 's4', trailId: 't3', date: addDays(1), quota: 60, used: 15 },
  { id: 's5', trailId: 't4', date: addDays(2), quota: 50, used: 10 },
  { id: 's6', trailId: 't5', date: addDays(3), quota: 90, used: 55 },
  { id: 's7', trailId: 't6', date: addDays(1), quota: 120, used: 60 },
  { id: 's8', trailId: 't6', date: addDays(2), quota: 120, used: 90 },
  { id: 's9', trailId: 't7', date: addDays(1), quota: 80, used: 15 },
];

export const users = [
  { id: 'u1', name: 'Admin Jateng', email: 'admin@mail.com', password: 'admin123', role: 'admin', phone: '081234567890' },
  { id: 'u2', name: 'Budi Pendaki', email: 'budi@mail.com', password: 'budi123', role: 'user', phone: '081298765432' },
];

export const bookings = [
  {
    id: 'b1',
    userId: 'u2',
    scheduleId: 's2',
    mountainName: 'Gunung Merbabu',
    trailName: 'Jalur Selo',
    date: schedules[1].date,
    hikers: 2,
    totalPrice: 150000, // Disesuaikan dengan asumsi 2 orang camp (75.000 x 2)
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  },
];
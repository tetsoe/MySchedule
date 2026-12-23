// SVG decorations: shape x style x color
const poli = (n, r2, r1 = 46) => 'M' + Array.from({
  length: n * 2
}, (_, i) => {
  const a = i * Math.PI / n - Math.PI / 2,
    r = i % 2 ? r2 : r1;
  return (50 + Math.cos(a) * r).toFixed(1) + ' ' + (50 + Math.sin(a) * r).toFixed(1)
}).join('L') + 'Z';
const BENTUK = {
  'Bintang': poli(5, 20),
  'Kilau': poli(4, 12),
  'Ledakan': poli(14, 32),
  'Matahari': poli(10, 28),
  'Segi enam': poli(3, 46),
  'Segitiga': 'M50 6L94 88H6Z',
  'Wajik': 'M50 4L88 50L50 96L12 50Z',
  'Hati': 'M50 90C-20 45 20-5 50 28C80-5 120 45 50 90Z',
  'Bulat': 'M50 6a44 44 0 1 1-.1 0Z',
  'Kotak': 'M10 10H90V90H10Z',
  'Awan': 'M22 76C0 76 2 44 26 46C26 16 70 14 72 42C100 38 102 76 76 76Z',
  'Bulan': 'M62 6C20 6 6 50 24 76C42 100 80 96 94 70C50 80 30 36 62 6Z',
  'Petir': 'M58 4L18 56H46L38 96L82 40H54Z',
  'Balon kata': 'M8 12H92V68H46L22 90L28 68H8Z',
  'Pita': 'M4 30H96L82 50L96 70H4L18 50Z',
  'Bunga': 'M50 38C35-8 85 8 62 40C108 25 92 80 62 60C80 105 20 105 38 60C8 80-8 25 38 40C15 8 65-8 50 38Z',
  'Panah': 'M6 38H58V16L96 50L58 84V62H6Z',
  'Tetes': 'M50 4C50 4 84 46 84 64a34 32 0 0 1-68 0C16 46 50 4 50 4Z',
  'Mahkota': 'M10 82L6 24L30 48L50 12L70 48L94 24L90 82Z',
  'Selotip': 'M4 34L96 30L92 66L8 70Z'
};
const GAYA = ['Isi', 'Garis', 'Stiker', 'Bayang', 'Putus'];

function svg(b, g, [h, s, l]) {
  const c = hex(h % 360, s, l),
    d = BENTUK[b],
    p = a => `<path d="${d}" ${a}/>`;
  const isi = [p(`fill="${c}"`), p(`fill="none" stroke="${c}" stroke-width="5"`), p(`fill="${c}" stroke="#fff" stroke-width="7" stroke-linejoin="round"`), p(`fill="#0004" transform="translate(5 5)"`) + p(`fill="${c}"`), p(`fill="${c}33" stroke="${c}" stroke-width="3" stroke-dasharray="7 5"`)][g];
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-8 -8 116 116">${isi}</svg>`)
}
let bentuk = 'Bintang',
  gaya = 0;


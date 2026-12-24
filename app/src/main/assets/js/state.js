const W = 1920,
  H = 1080;
const T = {
  scrap: {
    name: 'Scrapbook',
    pal: [
      ['#c9a882', '#fbf6ea', '#3b2f2a', '#d9574a'],
      ['#8fa89a', '#fbf8ee', '#263b33', '#e0913a'],
      ['#b9a5c9', '#fffaf6', '#332743', '#d65c86'],
      ['#34312f', '#efe7d8', '#2a2522', '#c0533f']
    ]
  },
  poster: {
    name: 'Poster',
    pal: [
      ['#ee5a36', '#fff1dc', '#1d1a19', '#ffd23f'],
      ['#2447c8', '#f4f1e8', '#10152e', '#b9f227'],
      ['#161616', '#ece8df', '#ece8df', '#ff4f8b'],
      ['#e9e2d0', '#20443a', '#20443a', '#d8432f']
    ]
  },
  board: {
    name: 'Papan',
    pal: [
      ['#f2eee6', '#ffffff', '#222222', '#3e7cb1'],
      ['#2f4a3e', '#f3efe2', '#24382f', '#e3a12f'],
      ['#f6d5d8', '#fffafa', '#4a2630', '#b8435f'],
      ['#1e2233', '#2c3249', '#eef0ff', '#f2b544']
    ]
  }
};
const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const def = () => ({
  tpl: 'scrap',
  pal: Object.fromEntries(Object.keys(T).map(k => [k, [...T[k].pal[0]]])),
  title: 'Jadwal Minggu Ini',
  name: '@namakamu',
  rows: DAYS.map(d => ({
    day: d,
    date: '',
    time: '',
    act: 'Offline'
  })),
  notes: 'Jadwal bisa berubah sewaktu-waktu',
  img: null,
  art: '',
  artOn: true,
  z: 1,
  px: 0,
  py: 0,
  fTitle: '',
  fBody: '',
  scale: 1,
  uk: {},
  bgW: '',
  bgK: .7,
  palUbah: {},
  items: [],
  geser: {},
  bgImg: null,
  bgA: 1,
  bx: 0,
  by: 0,
  bz: 1
});
let S = def(),
  IM = null,
  hits = [],
  EXPORT = false,
  redo = [],
  tab = 'template';
try {
  const s = JSON.parse(localStorage.getItem('jadwal2'));
  if (s) S = {
    ...def(),
    ...s,
    img: localStorage.getItem('jadwalFoto') || s.img || null,
    bgImg: localStorage.getItem('jadwalLatar')
  };
  else {
    const o = JSON.parse(localStorage.getItem('jadwal'));
    if (o) {
      S.rows = o.rows.map(r => ({
        ...r,
        time: r.time == '-' ? '' : r.time
      }));
      S.notes = o.notes;
      S.title = o.title;
      S.img = o.img.char
    }
  }
} catch (e) {}
const $ = id => document.getElementById(id),
  cv = $('c'),
  x = cv.getContext('2d');
const off = r => /^(offline|libur|off|-)?$/i.test(r.act.trim());
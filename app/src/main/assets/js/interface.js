// Gallery, colors, language, splash screen and tutorial
const L = (en, id) => LANG == 'en' ? en : id,
  tr = t => LANG == 'en' && EN.get(String(t)) || t;
const tulis = x.fillText.bind(x);
const milikPengguna = t => [...S.rows.flatMap(r => String(r.act).split(' ').map((_, i, k) => [k.slice(0, i + 1).join(' '), k.slice(i).join(' ')]).flat()), S.title, S.name, S.notes, ...S.rows.flatMap(r => [r.act, r.time, r.date]), ...S.items.map(i => i.t)].includes(t);
x.fillText = (t, ...a) => tulis(milikPengguna(t) ? t : tr(t), ...a);

function tema(t) {
  simpan('tema', t);
  document.body.classList.toggle('dark', t == 'dark')
}
let halG = 0;
const CACHE = new Map();
let antre = 0;
const kunci = k => k + JSON.stringify([S.pal[k], S.rows, S.title, S.name, S.notes, S.fTitle, S.fBody, S.scale, S.items, S.geser && S.geser[k], S.artOn, S.art, S.z, S.px, S.py, S.bgA,S.bgW,S.bgK, S.bx,S.by,S.bz, S.img && S.img.slice(-40), S.bgImg && S.bgImg.length + S.bgImg.slice(-60), document.fonts.status]);
function thumb(k) {
  const c = gal && gal.querySelector(`[data-k="${k}"] canvas`);
  if (!c) return;
  const s = kunci(k);
  let m = CACHE.get(s);
  if (!m) {
    const keep = S.tpl;
    S.tpl = k;
    draw();
    m = el('canvas', {
      width: 256,
      height: 144
    });
    m.getContext('2d').drawImage(cv, 0, 0, 256, 144);
    S.tpl = keep;
    draw();
    if (CACHE.size > 200) CACHE.clear();
    CACHE.set(s, m)
  }
  c.getContext('2d').drawImage(m, 0, 0)
};
function thumbs() {
  if (!gal) return;
  const id = ++antre,
    q = [...gal.querySelectorAll('[data-k]')].map(b => b.dataset.k).filter(k => {
      if (!CACHE.has(kunci(k))) return true;
      thumb(k)
    });
  (function lanjut() {
    if (id != antre || !q.length) return;
    requestAnimationFrame(() => {
      thumb(q.shift());
      setTimeout(lanjut)
    })
  })()
};
// galeri folder ada di folders.js
let gallery = () => el('div');
const bangun = build;
build = () => {
  const y = scrollY,
    s = [...document.querySelectorAll('main .chips')].map(c => c.scrollLeft);
  bangun();
  document.querySelectorAll('main .chips').forEach((c, i) => c.scrollLeft = s[i] || 0);
  $('m').append(iklan());
  scrollTo(0, y)
};
const iklan = () => el('a', {
  className: 'iklan',
  href: 'https://kotet.netlify.app/'
}, el('img', {
  src: 'img/iklan.png',
  alt: L('Discord server setup by Tetsoe', 'Jasa server Discord Tetsoe')
}), el('span', {
  textContent: L('Ad. Messy server? Tetsoe can tidy it up ›', 'Iklan. Server berantakan? Tetsoe bisa rapikan ›')
}));
next = () => {
  const n = $('next');
  if (!n) return;
  const now = new Date(),
    td = (now.getDay() + 6) % 7;
  for (let d = 0; d < 8; d++) {
    const r = S.rows[(td + d) % 7];
    if (off(r)) continue;
    const m = r.time.match(/(\d{1,2})[.:](\d{2})/),
      at = new Date(now);
    at.setDate(at.getDate() + d);
    at.setHours(m ? +m[1] : 23, m ? +m[2] : 59, 0, 0);
    if (at < now) continue;
    const min = (at - now) / 6e4 | 0,
      sisa = !m ? L('time not set', 'jam belum diisi') : min < 1440 ? L(`in ${min/60|0}h ${min%60}m`, `${min/60|0} jam ${min%60} menit lagi`) : L(`in ${min/1440|0} days`, `${min/1440|0} hari lagi`);
    n.textContent = L('Next: ', 'Berikutnya: ') + `${r.act}, ${r.day}, ${sisa}`;
    return
  }
  n.textContent = L('No live days yet. Turn one on.', 'Belum ada jadwal live. Nyalakan salah satu hari.')
};
const mundur = window.back;
window.back = () => {
  const t = document.querySelectorAll('.tur');
  if (t.length) {
    t.forEach(e => e.remove());
    return true
  }
  return mundur()
};


function pengaturan() {
  const s = $('sheet');
  s.textContent = '';
  const pilih = (judul, list, aktif, set) => [el('h3', {
    textContent: judul
  }), el('div', {
    className: 'row'
  }, ...list.map(([v, n]) => el('button', {
    textContent: n,
    className: v == aktif ? 'on' : '',
    onclick: () => set(v)
  })))];
  s.append(...pilih(L('Appearance', 'Tampilan'), [
    ['light', L('Light', 'Cerah')],
    ['dark', L('Dark', 'Gelap')]
  ], simpan('tema') || 'light', v => {
    tema(v);
    pengaturan()
  }), ...pilih(L('Language', 'Bahasa'), [
    ['en', 'English'],
    ['id', 'Indonesia']
  ], LANG, v => {
    simpan('bahasa', v);
    persist();
    location.reload()
  }), el('h3'), el('button', {
    textContent: L('Show tutorial', 'Lihat tutorial'),
    className: 'big',
    onclick: () => mulaiTutorial()
  }));
  grab(s);
  show()
}
tema(simpan('tema') || 'light');
terjemah(document.body);
$('atur').onclick = pengaturan;
const buka = $('buka');
$('terima').textContent = L('Thank you for using My Schedule', 'Terima kasih sudah menggunakan aplikasi My Schedule');
const masuk = ms => setTimeout(() => {
  buka.classList.add('hilang');
  setTimeout(() => {
    buka.remove();
    // di versi web berkas dimuat bergiliran, tunggu tutorial.js siap
    const tur = () => typeof mulaiTutorial == 'function' ? mulaiTutorial() : setTimeout(tur, 200);
    if (!simpan('tutorial3')) tur()
  }, 400)
}, ms);
if (sessionStorage.getItem('buka')) buka.remove();
else {
  sessionStorage.setItem('buka', '1');
  pembuka();
  setTimeout(() => {
    if (AC && AC.state == 'running') return masuk(2400);
    const k = $('ketuk');
    k.hidden = false;
    k.textContent = L('Tap to open', 'Ketuk untuk masuk');
    buka.onclick = () => {
      buka.onclick = null;
      k.hidden = true;
      pembuka();
      masuk(1600)
    }
  }, 500)
}
// ready backgrounds and photo drag hint
let halL = 0;

function muat(k) {
  return new Promise((ok, gagal) => {
    if (LATAR_DATA[k]) return ok(LATAR_DATA[k]);
    const s = el('script', {
      src: `backgrounds/${String(k).padStart(2,'0')}.js`,
      onload: () => ok(LATAR_DATA[k]),
      onerror: gagal
    });
    document.head.append(s)
  })
}

function daftarLatar() {
  const g = el('div', {
      className: 'latar'
    }),
    info = el('p', {
      className: 'info'
    }),
    n = Math.ceil(LATAR.length / 9);
  const isi = () => {
    halL = (halL + n) % n;
    info.textContent = `${halL+1} / ${n}`;
    g.replaceChildren(...LATAR.slice(halL * 9, halL * 9 + 9).map(([en, id, kecil], i) => el('button', {
      onclick: async () => {
        try {
          S.bgImg = await muat(halL * 9 + i);
          S.bgA = 1;
          S.bx = S.by = 0;
          S.bz = 1;
          BG = await img(S.bgImg);
          update()
        } catch (e) {
          say(L('Could not load', 'Gagal memuat'))
        }
      }
    }, el('img', {
      src: kecil,
      alt: ''
    }), el('span', {
      textContent: L(en, id)
    }))))
  };
  isi();
  return [g, nav2(d => {
    halL += d;
    isi()
  }), info]
}
$('switch').after(el('div', {
  id: 'hint',
  textContent: L('Drag your picture to move it, pinch to zoom', 'Geser fotomu untuk memindah, cubit untuk zoom')
}));

// Gallery, colors, language, splash screen and tutorial
const L = (en, id) => LANG == 'en' ? en : id,
  tr = t => LANG == 'en' && EN.get(String(t)) || t;
const tulis = x.fillText.bind(x);
x.fillText = (t, ...a) => tulis(tr(t), ...a);

function tema(t) {
  simpan('tema', t);
  document.body.classList.toggle('dark', t == 'dark')
}
let halG = 0,
  kat = T[S.tpl].cat;
const CACHE = new Map();
let antre = 0;
const kunci = k => k + JSON.stringify([S.pal[k], S.rows, S.title, S.name, S.notes, S.fTitle, S.fBody, S.scale, S.items, S.artOn, S.art, S.z, S.px, S.py, S.bgA,S.bgW,S.bgK, S.img && S.img.slice(-40), S.bgImg && S.bgImg.length + S.bgImg.slice(-60), document.fonts.status]);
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
function gallery() {
  gal = el('div');
  const isi = () => {
    const geser = gal.querySelector('.chips')?.scrollLeft || 0,
      ks = Object.keys(T).filter(k => T[k].cat == kat),
      n = Math.ceil(ks.length / 6);
    halG = (halG + n) % n;
    gal.replaceChildren(el('h3', {
      textContent: L(`${Object.keys(T).length} designs`, `${Object.keys(T).length} desain`)
    }), el('div', {
      className: 'chips'
    }, ...KATEGORI.map((c, i) => el('button', {
      textContent: c.split(',')[L(1, 0)],
      className: i == kat ? 'on' : '',
      onclick: () => {
        kat = i;
        halG = 0;
        isi()
      }
    }))), el('div', {
      className: 'gal'
    }, ...ks.slice(halG * 6, halG * 6 + 6).map(k => {
      const b = el('button', {
        className: k == S.tpl ? 'on' : '',
        onclick: () => pickTpl(k)
      }, el('canvas', {
        width: 256,
        height: 144
      }), tr(T[k].name));
      b.dataset.k = k;
      return b
    })), nav2(d => {
      halG += d;
      isi()
    }), el('p', {
      className: 'info',
      textContent: `${halG+1} / ${n}`
    }));
    gal.querySelector('.chips').scrollLeft = geser;
    thumbs()
  };
  isi();
  return gal
};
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
const LANGKAH = [
  ['.gal', 0, 'Pick a design. Tap a small picture, or use the category buttons above.', 'Pilih desain. Ketuk gambar kecilnya, atau pakai tombol kategori di atasnya.'],
  ['.big.utama', 0, 'Tap here to add your character picture from your phone.', 'Ketuk di sini untuk memasukkan gambar karaktermu dari HP.'],
  ['#c', 0, 'Drag your picture with one finger so it fits the slot.', 'Geser gambar karaktermu dengan satu jari supaya pas di slot foto.', 'geser'],
  ['#c', 0, 'Pinch with two fingers to zoom in or out. Tap the picture for a size slider or to change it.', 'Cubit dengan dua jari untuk memperbesar atau memperkecil. Ketuk gambar untuk penggeser ukuran atau mengganti foto.', 'cubit'],
  ['#prev', 0, 'Use these arrows to try the next design. Your picture stays.', 'Pakai panah ini untuk mencoba desain lain. Gambarmu tetap ada.'],
  ['#warna', 0, 'Color: change background, paper, text and accent.', 'Warna: ganti latar, kertas, tulisan, dan aksen.'],
  ['.dayrow .day', 1, 'Tap a day to write the activity, time and date.', 'Ketuk hari untuk mengisi kegiatan, jam, dan tanggal.'],
  ['.sw1', 1, 'Tap to switch a day between Live and Off.', 'Ketuk untuk mengubah hari jadi Live atau Libur.'],
  ['#m', 2, 'Decorate: ready backgrounds, text, stickers and shapes. Drag them on the picture.', 'Hias: latar siap pakai, teks, stiker, dan bentuk. Geser di atas gambar.'],
  ['#undo', 0, 'Made a mistake? Tap Undo.', 'Salah pencet? Ketuk Urungkan.'],
  ['#save', 0, 'Save puts the picture in your gallery. Share sends it right away.', 'Simpan memasukkan gambar ke galeri. Bagikan langsung mengirimnya.']
];

function mulaiTutorial(i = 0) {
  simpan('tutorial2', '1');
  document.querySelectorAll('.tur').forEach(e => e.remove());
  close();
  if (i >= LANGKAH.length) {
    tab = 0;
    build();
    return
  }
  const [sel, t, en, id, gerak] = LANGKAH[i];
  tab = t;
  build();
  setTimeout(() => {
    const e = document.querySelector(sel);
    if (!e) return;
    scrollTo(0, 0);
    if (!e.closest('#top')) scrollTo(0, e.getBoundingClientRect().top - $('top').offsetHeight - 10);
    const b = e.getBoundingClientRect(),
      h = Math.min(b.height, innerHeight * .3),
      lubang = el('div', {
        className: 'tur lubang'
      }),
      jari = el('div', {
        className: 'tur jari ' + (gerak || ''),
        textContent: gerak == 'cubit' ? '🤏' : '👆'
      });
    lubang.style.cssText = `left:${b.left-4}px;top:${b.top-4}px;width:${b.width+8}px;height:${h+8}px`;
    jari.style.cssText = `left:${b.left+b.width/2-18}px;top:${b.top+h/2}px`;
    const kartu = el('div', {
      className: 'tur kartu'
    }, el('small', {
      textContent: `${i+1} / ${LANGKAH.length}`
    }), el('p', {
      textContent: L(en, id)
    }), el('div', {
      className: 'row'
    }, el('button', {
      textContent: L('Skip', 'Lewati'),
      onclick: () => mulaiTutorial(99)
    }), el('button', {
      className: 'on',
      textContent: i < LANGKAH.length - 1 ? L('Next', 'Lanjut') : L('Start', 'Mulai'),
      onclick: () => mulaiTutorial(i + 1)
    })));
    kartu.style[b.top + h / 2 > innerHeight * .55 ? 'top' : 'bottom'] = '20px';
    document.body.append(el('div', {
      className: 'tur blok'
    }), lubang, jari, kartu)
  }, 350)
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
    if (!simpan('tutorial2')) mulaiTutorial()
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
const hiasLama = ornamen;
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
ornamen = () => [el('h3', {
  textContent: L(`${LATAR.length} ready backgrounds`, `${LATAR.length} latar siap pakai`)
}), ...daftarLatar(), el('button', {
  textContent: L('Remove background', 'Hapus latar'),
  onclick: () => {
    S.bgImg = BG = null;
    update()
  }
}), ...hiasLama()];
$('switch').after(el('div', {
  id: 'hint',
  textContent: L('Drag your picture to move it, pinch to zoom', 'Geser fotomu untuk memindah, cubit untuk zoom')
}));

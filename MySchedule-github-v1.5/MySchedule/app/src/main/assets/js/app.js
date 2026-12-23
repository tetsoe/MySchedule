let q, t, hist = [],
  last = '';
const stored = {};

function put(k, v) {
  if (stored[k] !== v) {
    v ? localStorage.setItem(k, v) : localStorage.removeItem(k);
    stored[k] = v
  }
}

function snap() {
  return JSON.stringify({
    ...S,
    img: undefined,
    bgImg: undefined
  })
}

function persist() {
  const j = snap(),
    now = {
      j,
      img: S.img,
      bg: S.bgImg
    };
  if (last && (j != last.j || now.img != last.img || now.bg != last.bg)) {
    hist.push(last);
    if (hist.length > 30) hist.shift();
    redo = []
  }
  last = now;
  tombol();
  try {
    put('jadwal2', j);
    put('jadwalFoto', S.img);
    put('jadwalLatar', S.bgImg)
  } catch (e) {
    say('Penyimpanan penuh. Pakai gambar yang lebih kecil atau kurangi stiker.')
  }
}

function update() {
  if (!q) q = requestAnimationFrame(() => {
    q = 0;
    draw()
  });
  clearTimeout(t);
  t = setTimeout(persist, 400)
}

function tombol() {
  $('undo').disabled = !hist.length;
  $('redo').disabled = !redo.length
}

function undo() {
  clearTimeout(t);
  persist();
  if (!hist.length) return;
  const h = hist.pop();
  redo.push(last);
  restore(h)
}

function again() {
  if (!redo.length) return;
  hist.push(last);
  restore(redo.pop())
}

function restore(h) {
  S = {
    ...S,
    ...JSON.parse(h.j),
    img: h.img,
    bgImg: h.bg
  };
  last = h;
  tombol();
  put('jadwal2', h.j);
  put('jadwalFoto', h.img);
  put('jadwalLatar', h.bg);
  close();
  load().then(() => {
    build();
    draw();
    thumbs()
  })
}

function el(tag, p = {}, ...k) {
  const e = Object.assign(document.createElement(tag), p);
  e.append(...k);
  return e
}

function field(label, o, k, area) {
  const i = el(area ? 'textarea' : 'input', {
    value: o[k]
  });
  i.oninput = () => {
    o[k] = i.value;
    update();
    list()
  };
  return [el('label', {
    textContent: label
  }), i]
}

function close() {
  $('sheet').classList.remove('open');
  $('shade').classList.remove('open');
  document.activeElement.blur();
  if (gal) setTimeout(() => thumb(S.tpl), 50)
}
$('shade').onclick = close;
window.back = () => {
  const o = $('sheet').classList.contains('open');
  close();
  return o
};

function grab(s) {
  const g = el('div', {
    id: 'grab'
  });
  let y0;
  g.onpointerdown = e => {
    y0 = e.clientY;
    g.setPointerCapture(e.pointerId);
    s.style.transition = 'none'
  };
  g.onpointermove = e => {
    if (y0 != null) s.style.transform = `translateY(${Math.max(0,e.clientY-y0)}px)`
  };
  g.onpointerup = g.onpointercancel = e => {
    const d = e.clientY - y0;
    y0 = null;
    s.style.transition = s.style.transform = '';
    if (d > 70) close()
  };
  s.prepend(g)
}

// emoji sudah punya warna sendiri
const emojiSaja = t => /^(\p{Extended_Pictographic}|\p{Emoji_Modifier}|\uFE0F|\u200D|\s)+$/u.test(t);

function open(k, i) {
  const s = $('sheet');
  s.textContent = '';
  if (k == 'row') {
    const r = S.rows[i],
      act = field('Kegiatan', r, 'act'),
      time = field('Jam (mis. 19.00 WIB)', r, 'time');
    const chips = el('div', {
      className: 'chips'
    }, ...['Offline', 'Zatsudan', 'Gaming', 'Karaoke', 'Collab', 'Menggambar', 'ASMR'].map(c => el('button', {
      textContent: tr(c),
      onclick: () => {
        r.act = act[1].value = tr(c);
        update();
        list()
      }
    })));
    const jam = el('div', {
      className: 'chips'
    }, ...['15.00', '19.00', '20.00', '21.00'].map(c => el('button', {
      textContent: c,
      onclick: () => {
        r.time = time[1].value = c;
        update();
        list()
      }
    })));
    s.append(el('div', {
      className: 'row'
    }, el('button', {
      textContent: '‹ Hari sebelumnya',
      onclick: () => open('row', (i + 6) % 7)
    }), el('button', {
      textContent: 'Hari berikutnya ›',
      onclick: () => open('row', (i + 1) % 7)
    })), el('h3', {
      textContent: r.day
    }), ...act, chips, ...time, jam, el('div', {
      className: 'row'
    }, el('div', {}, ...field('Hari', r, 'day')), el('div', {}, ...field('Tanggal', r, 'date'))))
  } else if (k == 'photo') {
    const z = el('input', {
      type: 'range',
      min: .5,
      max: 3,
      step: .01,
      value: S.z
    });
    z.oninput = () => {
      S.z = +z.value;
      update()
    };
    s.append(el('h3', {
      textContent: 'Foto karakter'
    }), el('div', {
      className: 'row'
    }, el('button', {
      textContent: 'Ganti foto',
      onclick: () => pick('photo')
    }), el('button', {
      textContent: 'Posisi awal',
      onclick: () => {
        S.z = 1;
        S.px = S.py = 0;
        z.value = 1;
        update()
      }
    }), el('button', {
      textContent: 'Hapus',
      onclick: () => {
        S.img = IM = null;
        update();
        close()
      }
    })), el('label', {
      textContent: 'Ukuran'
    }), z, ...field('Art by (pembuat gambar)', S, 'art'), artBtn())
  } else if (k == 'item' && S.items[i].k) blokSheet(s, i);
  else if (k == 'item') {
    const it = S.items[i];
    const sl = (label, key, min, max) => {
      const r = el('input', {
        type: 'range',
        min,
        max,
        value: it[key]
      });
      r.oninput = () => {
        it[key] = +r.value;
        update()
      };
      return [el('label', {
        textContent: label
      }), r]
    };
    s.append(el('h3', {
      textContent: it.src ? 'Stiker' : emojiSaja(it.t) ? 'Emoji' : 'Teks bebas'
    }));
    if (!it.src && !emojiSaja(it.t)) {
      const c = colorBox(it.c, v => it.c = v);
      s.append(...field('Tulisan', it, 't'), el('label', {
        textContent: 'Warna'
      }), c, el('label', {
        textContent: 'Font'
      }), fontPick(it, 'f'))
    }
    s.append(...sl('Ukuran', 's', 60, 1400), ...sl('Putar', 'r', -180, 180), el('h3'), el('div', {
      className: 'row'
    }, el('button', {
      textContent: 'Gandakan',
      onclick: () => {
        S.items.push({
          ...it,
          x: it.x + 60,
          y: it.y + 60
        });
        update();
        close()
      }
    }), el('button', {
      textContent: 'Ke depan',
      onclick: () => {
        S.items.push(...S.items.splice(i, 1));
        update();
        close()
      }
    }), el('button', {
      textContent: 'Hapus',
      onclick: () => {
        S.items.splice(i, 1);
        update();
        close()
      }
    })))
  } else s.append(...field({
    title: 'Judul',
    name: 'Nama / akun',
    notes: 'Catatan'
  } [k], S, k, k == 'notes'));
  s.append(el('h3'), el('button', {
    textContent: 'Selesai',
    className: 'on',
    style: 'width:100%',
    onclick: close
  }));
  grab(s);
  s.classList.add('open');
  $('shade').classList.add('open')
}
const FONTS = ['Fredoka', 'Anton', 'Kalam', 'DM Serif Display', 'Space Mono', 'Permanent Marker', 'VT323', 'Lilita One', 'Bangers', 'Pacifico', 'Bebas Neue', 'Caveat', 'Patrick Hand', 'Baloo 2', 'Poppins', 'Press Start 2P', 'Lobster', 'Shrikhand', 'Josefin Sans'];

function fontPick(o, k) {
  const box = el('div', {
    className: 'chips'
  });
  const mark = () => box.childNodes.forEach(b => b.className = b.dataset.f == (o[k] || '') ? 'on' : '');
  for (const f of ['', ...FONTS]) {
    const b = el('button', {
      textContent: f || 'Bawaan',
      onclick: () => {
        o[k] = f;
        mark();
        update()
      }
    });
    b.dataset.f = f;
    if (f) b.style.fontFamily = `"${f}"`;
    box.append(b)
  }
  mark();
  return box
}

function hex(h, s, l) {
  s /= 100;
  l /= 100;
  const f = n => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0')
  };
  return '#' + f(0) + f(8) + f(4)
}

function hsl(c) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2;
  let h = 0;
  if (d) h = M == r ? ((g - b) / d + 6) % 6 : M == g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) * 100 : 0, l * 100]
}
const SW = ['#ffffff', '#f6ecd9', '#161616', '#e53935', '#f4511e', '#ffb300', '#fdd835', '#7cb342', '#00897b', '#29b6f6', '#3949ab', '#8e24aa', '#ec407a', '#f8bbd0', '#b3e5fc', '#6d4c41'];

function colorBox(value, set) {
  const box = el('div'),
    hx = el('input', {
      value,
      maxLength: 7
    });
  let v = value;
  const names = ['Warna', 'Pekat', 'Terang'],
    max = [360, 100, 100];
  const sl = names.map((n, i) => {
    const r = el('input', {
      type: 'range',
      min: 0,
      max: max[i]
    });
    r.oninput = () => go(hex(...sl.map(q => +q.value)), true);
    return r
  });

  function go(c, fromSlider) {
    v = c;
    set(c);
    hx.value = c;
    if (!fromSlider) hsl(c).forEach((n, i) => sl[i].value = n);
    update()
  }
  hx.onchange = () => {
    const c = hx.value.trim().replace(/^#?/, '#').toLowerCase();
    /^#[0-9a-f]{6}$/.test(c) ? go(c) : hx.value = v
  };
  hsl(value).forEach((n, i) => sl[i].value = n);
  box.append(el('div', {
    className: 'sw'
  }, ...SW.map(c => el('button', {
    ariaLabel: c,
    style: 'background:' + c,
    onclick: () => go(c)
  }))), ...sl.flatMap((r, i) => [el('label', {
    textContent: names[i]
  }), r]), el('label', {
    textContent: 'Kode warna'
  }), hx);
  return box
}


function show() {
  $('sheet').classList.add('open');
  $('shade').classList.add('open')
}

function week(n) {
  const d = new Date();
  d.setHours(12);
  d.setDate(d.getDate() - (d.getDay() + 6) % 7 + n * 7);
  S.rows.forEach(r => {
    r.day = d.toLocaleDateString(LOKAL(), {
      weekday: 'long'
    });
    r.date = d.toLocaleDateString(LOKAL(), {
      day: 'numeric',
      month: 'short'
    });
    d.setDate(d.getDate() + 1)
  });
  list();
  update()
}
let gal;




function add(it) {
  if (S.tpl == 'kosong') it.only = 'kosong';
  S.items.push({
    x: 960,
    y: 540,
    r: 0,
    ...it
  });
  update();
  open('item', S.items.length - 1)
}

function pick(mode) {
  picking = mode;
  $('file').click()
}
let picking = 'photo';

function extras() {
  const size = el('input', {
    type: 'range',
    min: .8,
    max: 1.25,
    step: .01,
    value: S.scale
  });
  size.oninput = () => {
    S.scale = +size.value;
    update()
  };
  const a = el('input', {
    type: 'range',
    min: .1,
    max: 1,
    step: .01,
    value: S.bgA
  });
  a.oninput = () => {
    S.bgA = +a.value;
    update()
  };
  return [...mentah(), ...field('Art by (pembuat gambar karakter)', S, 'art'), artBtn(), el('h3', {
      textContent: 'Tambahkan (bisa digeser dan dicubit)'
    }), el('div', {
      className: 'row'
    }, el('button', {
      textContent: '+ Teks',
      onclick: () => add({
        t: tr('Tulisan baru'),
        c: '#ffffff',
        s: 300,
        f: ''
      })
    }), el('button', {
      textContent: '+ Stiker / logo',
      onclick: () => pick('sticker')
    })),
    el('div', {
      className: 'chips'
    }, ...['⭐', '❤️', '🎮', '🎤', '🌙', '✨', '🎂', '🐱', '🌸', '🔥', '📚', '🎨'].map(e => el('button', {
      textContent: e,
      onclick: () => add({
        t: e,
        c: '#ffffff',
        s: 480,
        f: ''
      })
    }))),
    el('h3', {
      textContent: 'Latar sendiri'
    }), el('div', {
      className: 'row'
    }, el('button', {
      textContent: 'Pilih gambar latar',
      onclick: () => pick('bg')
    }), el('button', {
      textContent: 'Hapus latar',
      onclick: () => {
        S.bgImg = BG = null;
        update()
      }
    })), el('label', {
      textContent: 'Ketebalan latar'
    }), a,
    el('h3', {
      textContent: 'Font judul'
    }), fontPick(S, 'fTitle'), el('h3', {
      textContent: 'Font isi'
    }), fontPick(S, 'fBody'), el('label', {
      textContent: 'Ukuran tulisan'
    }), size
  ]
}
let days;

function list() {
  if (!days) return;
  days.replaceChildren(...S.rows.map((r, i) => el('div', {
    className: 'dayrow' + (off(r) ? ' off' : '')
  }, el('button', {
    className: 'day',
    onclick: () => open('row', i)
  }, el('b', {
    textContent: r.day
  }), el('span', {
    textContent: (r.act || 'Offline') + (r.time ? ', ' + r.time : '')
  })), el('button', {
    className: 'sw1',
    textContent: off(r) ? 'Libur' : 'Live',
    onclick: () => {
      if (off(r)) r.act = r.prev || 'Zatsudan';
      else {
        r.prev = r.act;
        r.act = 'Offline'
      }
      list();
      update()
    }
  }))));
  next()
}

function next() {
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
    const min = (at - now) / 6e4 | 0;
    n.textContent = `Stream berikutnya: ${r.act}, ${r.day}. ` + (!m ? 'Jam belum diisi.' : min < 1440 ? `${min/60|0} jam ${min%60} menit lagi.` : `${min/1440|0} hari lagi.`);
    return
  }
  n.textContent = 'Belum ada jadwal live. Nyalakan salah satu hari.'
}
setInterval(next, 30000);

function pickTpl(k) {
  S.tpl = k;
  build();
  update();
  thumb(k);
  flip();
  say(T[k].name)
}

function step(d) {
  const k = Object.keys(T);
  pickTpl(k[(k.indexOf(S.tpl) + d + k.length) % k.length])
}

function shuffle() {
  const k = Object.keys(T).filter(k => k != S.tpl && k != 'kosong' && k != 'unggah'),
    n = k[Math.random() * k.length | 0],
    p = T[n].pal;
  S.pal[n] = [...p[Math.random() * p.length | 0]];
  pickTpl(n)
}

function flip() {
  cv.animate([{
    transform: 'rotate(-1.5deg) scale(.96)'
  }, {
    transform: 'none'
  }], {
    duration: 220,
    easing: 'ease-out'
  })
}
let st;

function say(t) {
  const e = $('say');
  e.textContent = t;
  e.hidden = false;
  clearTimeout(st);
  st = setTimeout(() => e.hidden = true, 1400)
}

function build() {
  const m = $('m');
  days = el('div');
  const P = S.pal[S.tpl];
  const tabs = el('nav', {}, ...['Desain', 'Jadwal', 'Hias'].map((n, i) => el('button', {
    textContent: n,
    className: i == tab ? 'on' : '',
    onclick: () => {
      tab = i;
      build();
      if (!i) thumbs();
      scrollTo(0, 0);
      $('m').animate([{
        opacity: 0
      }, {
        opacity: 1
      }], 150)
    }
  })));
  const panel = [() => [el('button', {
      textContent: 'Tambah gambar karakter',
      className: 'big utama',
      onclick: () => S.img ? open('photo') : pick('photo')
    }), gallery(), el('div', {
      className: 'row'
    }, el('button', {
      textContent: 'Acak desain',
      onclick: shuffle
    }), el('button', {
      textContent: 'Preset saya',
      onclick: presets
    }), el('button', {
      textContent: 'Desain sendiri dari nol',
      onclick: () => {
        tab = 2;
        pickTpl('kosong');
        scrollTo(0, 0);
        if (S.items.some(i => i.only == 'kosong')) tanyaKanvas();
      }
    }))],
    () => [el('p', {
      id: 'next'
    }), el('div', {
      className: 'row'
    }, el('button', {
      textContent: 'Isi minggu ini',
      onclick: () => week(0)
    }), el('button', {
      textContent: 'Isi minggu depan',
      onclick: () => week(1)
    })), el('h3'), days, el('div', {
      className: 'row'
    }, el('button', {
      textContent: 'Hapus semua isi',
      onclick: () => {
        konfirmasi('Hapus semua isi dan foto?', () => {
          S = def();
          isiBawaan();
          IM = BG = null;
          build();
          update();
          thumbs()
        });
      }
    }))],
    () => []
  ][tab]();
  $('nav').replaceChildren(...tabs.childNodes);
  $('nama').textContent = T[S.tpl].name;
  m.replaceChildren(...panel);
  list()
}

function presets() {
  let L = [];
  try {
    L = JSON.parse(localStorage.getItem('preset')) || []
  } catch (e) {}
  const s = $('sheet');
  s.textContent = '';
  const keep = () => {
    try {
      localStorage.setItem('preset', JSON.stringify(L));
      return true
    } catch (e) {
      say('Penyimpanan penuh');
      return false
    }
  };
  const nama = el('input', {
    placeholder: 'Nama preset',
    maxLength: 30
  });
  s.append(el('h3', {
      textContent: 'Preset'
    }), nama, el('button', {
      textContent: 'Simpan preset sekarang',
      className: 'big',
      onclick: () => {
        const n = nama.value.trim() || 'Preset ' + (L.length + 1),
          i = L.findIndex(p => p.n == n),
          v = {
            n,
            j: snap()
          };
        i < 0 ? L.push(v) : L[i] = v;
        if (keep()) {
          presets();
          say('Preset tersimpan')
        }
      }
    }),
    ...L.map((p, i) => el('div', {
      className: 'row'
    }, el('button', {
      textContent: p.n,
      onclick: () => {
        S = {
          ...S,
          ...JSON.parse(p.j),
          img: S.img,
          bgImg: S.bgImg
        };
        isiBawaan();
        persist();
        close();
        load().then(() => {
          build();
          draw();
          thumbs()
        });
        say('Preset dipakai')
      }
    }), el('button', {
      textContent: 'Hapus',
      onclick: () => {
        L.splice(i, 1);
        if (keep()) presets()
      }
    }))),
    el('p', {
      textContent: 'Foto karakter dan gambar latar tidak ikut disimpan.'
    }));
  s.classList.add('open');
  $('shade').classList.add('open')
}

function img(src) {
  return new Promise(ok => {
    if (!src) return ok(null);
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => ok(null);
    i.src = src
  })
}
async function load() {
  IM = await img(S.img);
  BG = await img(S.bgImg)
}
$('file').onchange = () => {
  const f = $('file').files[0],
    mode = picking;
  picking = 'photo';
  if (!f) return;
  const u = URL.createObjectURL(f),
    i = new Image();
  i.onload = () => {
    const max = mode == 'bg' ? 1920 : mode == 'sticker' ? 600 : 1400,
      k = Math.min(1, max / Math.max(i.width, i.height)),
      c = el('canvas', {
        width: i.width * k | 0,
        height: i.height * k | 0
      });
    c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    let d = c.toDataURL('image/webp', .88);
    if (!d.startsWith('data:image/webp') && mode == 'bg') d = c.toDataURL('image/jpeg', .9);
    URL.revokeObjectURL(u);
    if (mode == 'sticker') return add({
      src: d,
      s: 300
    });
    if (mode == 'bg') {
      S.bgImg = d;
      S.bx = S.by = 0;
      S.bz = 1;
    }
    else {
      S.img = d;
      S.art = '';
      S.z = 1;
      S.px = S.py = 0
    }
    close();
    load().then(() => {
      update();
      thumbs();
      if (mode == 'photo') open('photo')
    })
  };
  i.onerror = () => say('Foto tidak bisa dibuka');
  i.src = u;
  $('file').value = ''
};
const P = {};
let start, moved, target;
const pt = e => {
  const b = cv.getBoundingClientRect();
  return {
    x: (e.clientX - b.left) * W / b.width,
    y: (e.clientY - b.top) * H / b.height
  }
};
cv.onpointerdown = e => {
  cv.setPointerCapture(e.pointerId);
  const p = pt(e);
  P[e.pointerId] = p;
  if (Object.keys(P).length == 1) {
    start = p;
    moved = false;
    target = [...hits].reverse().find(h => p.x >= h.X && p.x <= h.X + h.w && p.y >= h.Y && p.y <= h.Y + h.h)
  }
};
cv.onpointermove = e => {
  const old = P[e.pointerId];
  if (!old || !start) return;
  const p = pt(e),
    other = Object.entries(P).find(([id]) => id != e.pointerId);
  if (Math.hypot(p.x - start.x, p.y - start.y) * cv.clientWidth / W > 10 || other) moved = true;
  if (moved && target && target.k == 'item') {
    const it = S.items[target.i];
    if (other) {
      const o = other[1],
        a = Math.hypot(old.x - o.x, old.y - o.y),
        b = Math.hypot(p.x - o.x, p.y - o.y);
      if (a > 10) it.s = Math.min(1900, Math.max(60, it.s * b / a))
    } else {
      it.rx = (it.rx ?? it.x) + p.x - old.x;
      it.ry = (it.ry ?? it.y) + p.y - old.y;
      it.x = Math.abs(it.rx - 960) < 18 ? 960 : Math.max(0, Math.min(W, it.rx));
      it.y = Math.abs(it.ry - 540) < 18 ? 540 : Math.max(0, Math.min(H, it.ry))
    }
    update()
  } else if (moved && IM && target && target.k == 'photo') {
    if (other) {
      const o = other[1],
        a = Math.hypot(old.x - o.x, old.y - o.y),
        b = Math.hypot(p.x - o.x, p.y - o.y);
      if (a > 10) S.z = Math.min(3, Math.max(.5, S.z * b / a))
    } else {
      S.px += (p.x - old.x) / target.w;
      S.py += (p.y - old.y) / target.h
    }
    update()
  }
  P[e.pointerId] = p
};
cv.onpointercancel = e => {
  delete P[e.pointerId];
  S.items.forEach(i => {
    delete i.rx;
    delete i.ry
  })
};
cv.onpointerup = e => {
  const q0 = P[e.pointerId];
  if (q0 && start && Object.keys(P).length == 1 && !(target && (target.k == 'item' || target.k == 'photo' && IM))) {
    const dx = pt(e).x - start.x;
    if (Math.abs(dx) > 300 && S.tpl != 'kosong' && S.tpl != 'unggah') {
      moved = true;
      step(dx < 0 ? 1 : -1)
    }
  }
  S.items.forEach(i => {
    delete i.rx;
    delete i.ry
  });
  delete P[e.pointerId];
  if (Object.keys(P).length) moved = true
};
cv.onclick = () => {
  if (moved || !target) return;
  if (target.k == 'photo' && !IM) pick('photo');
  else open(target.k, target.i)
};

function out(share) {
  EXPORT = true;
  draw();
  const d = cv.toDataURL('image/png');
  EXPORT = false;
  draw();
  if (window.Android) {
    if (Android.setLang) Android.setLang(LANG);
    Android.save(d.split(',')[1], share);
  }
  else el('a', {
    href: d,
    download: 'my-schedule.png'
  }).click()
}
$('undo').onclick = undo;
$('redo').onclick = again;

document.onvisibilitychange = () => {
  if (document.hidden) {
    clearTimeout(t);
    persist()
  }
};
$('prev').onclick = () => step(-1);
$('nxt').onclick = () => step(1);
$('save').onclick = () => out(false);
$('share').onclick = () => out(true);

// In-app confirmation instead of the Android system dialog
function konfirmasi(pesan, lanjut) {
  const s = $('sheet');
  s.textContent = '';
  s.append(el('h3', { textContent: pesan }), el('div', { className: 'row' },
    el('button', { textContent: L('Cancel', 'Batal'), onclick: close }),
    el('button', { className: 'on', textContent: L('Delete', 'Hapus'), onclick: () => { close(); lanjut(); } })));
  grab(s);
  show();
}

// Dates on every design, color picker and full screen preview
let tertulis = [];
const txtDasar = txt;
txt = (t, ...a) => {
  tertulis.push(String(t).toUpperCase());
  txtDasar(t, ...a);
};

// Designs without a date slot show the date next to the day name
const drawDasar = draw;
draw = () => {
  tertulis = [];
  drawDasar();
  const perlu = S.tpl != 'kosong' && S.rows.some(r => r.date) && !S.rows.some(r => r.date &&
    tertulis.some(t => t.includes(r.date.toUpperCase()) || t == r.date.split(' ')[0]));
  if (!perlu) return;
  const asli = S.rows;
  S.rows = asli.map(r => {
    if (!r.date) return r;
    const hari = HARI.some(h => h.includes(r.day)) ? r.day.slice(0, 3) : r.day;
    return { ...r, day: `${hari} ${r.date}` };
  });
  try {
    x.clearRect(0, 0, W, H);
    drawDasar();
  } finally {
    S.rows = asli;
  }
};

function perbesar() {
  EXPORT = true;
  draw();
  const src = cv.toDataURL('image/png');
  EXPORT = false;
  draw();
  const lapis = el('div', { id: 'besar', onclick: () => lapis.remove() }, el('img', { src }));
  document.body.append(lapis);
}
// Blank canvas for custom designs
function kosongkan() {
  S.items = S.items.filter(i => i.only != 'kosong');
  S.bgImg = BG = null;
  S.bgW = '';
  close();
  update();
}

function tanyaKanvas() {
  const s = $('sheet');
  s.textContent = '';
  s.append(el('h3', { textContent: L('You already have your own design', 'Kamu sudah punya desain sendiri') }),
    el('button', { className: 'big', textContent: L('Continue editing', 'Lanjutkan desain'), onclick: close }),
    el('button', { className: 'big', textContent: L('Start with a blank canvas', 'Mulai kanvas kosong'), onclick: kosongkan }));
  grab(s);
  show();
}

const pickDasar = pick;
pick = mode => {
  if (mode == 'photo' && S.tpl == 'kosong' && !S.items.some(i => i.only == 'kosong' && i.k == 'foto')) {
    S.items.push(baru('foto', { x: 390, y: 520, s: 600 }));
    update();
  }
  pickDasar(mode);
};


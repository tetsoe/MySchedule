// latar bisa digeser pakai jari atau mouse
let lagiGeser = false;
const gerakAsli = cv.onpointermove,
  lepasAsli = cv.onpointerup;
const batas = (n, a, b) => Math.min(b, Math.max(a, n));

function zoomLatar(z) {
  S.bz = batas(z, 1, 3);
  update();
}

cv.onpointermove = e => {
  const lama = P[e.pointerId];
  const kenaLain = target && (target.k == 'item' || (target.k == 'photo' && IM));
  if (!lama || !start || !BG || kenaLain) return gerakAsli(e);

  const p = pt(e),
    jari2 = Object.entries(P).find(([id]) => id != e.pointerId);
  if (!moved && !jari2 && Math.hypot(p.x - start.x, p.y - start.y) * cv.clientWidth / W <= 10) return;
  moved = lagiGeser = true;

  if (jari2) {
    const o = jari2[1],
      a = Math.hypot(lama.x - o.x, lama.y - o.y),
      b = Math.hypot(p.x - o.x, p.y - o.y);
    if (a > 10) zoomLatar((S.bz || 1) * b / a);
  } else {
    // kalau gambarnya pas sekali, diperbesar sedikit biar ada ruang geser
    if ((S.bz || 1) < 1.2) S.bz = 1.2;
    const [, , w, h] = posisiLatar();
    S.bx = batas(S.bx + (p.x - lama.x) * 2 / (w - W), -1, 1);
    S.by = batas(S.by + (p.y - lama.y) * 2 / (h - H), -1, 1);
    update();
  }
  P[e.pointerId] = p;
};

cv.onpointerup = e => {
  if (lagiGeser) start = null; // jangan dianggap swipe ganti desain
  lagiGeser = false;
  lepasAsli(e);
};

cv.addEventListener('wheel', e => {
  if (!BG) return;
  e.preventDefault();
  zoomLatar((S.bz || 1) - e.deltaY / 1000);
}, { passive: false });


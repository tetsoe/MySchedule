// Mouse, papan ketik, seret-lepas dan tempel gambar (PC, laptop, tablet)
function sasaran(e) {
  const p = pt(e);
  return [...hits].reverse().find(h => p.x >= h.X && p.x <= h.X + h.w && p.y >= h.Y && p.y <= h.Y + h.h);
}
cv.addEventListener('wheel', e => {
  if (menata) return;
  const h = sasaran(e);
  if (!h) return;
  const k = Math.exp(-e.deltaY / 800);
  if (h.k == 'item') S.items[h.i].s = Math.min(1900, Math.max(60, S.items[h.i].s * k));
  else if (h.k == 'photo' && IM) S.z = Math.min(3, Math.max(.5, S.z * k));
  else return;
  // jangan sekalian memperbesar latar
  e.preventDefault();
  e.stopImmediatePropagation();
  update();
}, { passive: false, capture: true });

function masukkan(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const d = new DataTransfer();
  d.items.add(file);
  picking = 'photo';
  $('file').files = d.files;
  $('file').onchange();
}
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => {
  e.preventDefault();
  masukkan(e.dataTransfer.files[0]);
});
addEventListener('paste', e => {
  const f = [...(e.clipboardData?.files || [])][0];
  if (f) masukkan(f);
});
addEventListener('keydown', e => {
  if (e.key == 'Escape') return void window.back();
  if (/INPUT|TEXTAREA/.test(e.target.tagName) || posisiTur) return;
  const k = e.key.toLowerCase(), ctrl = e.ctrlKey || e.metaKey;
  if (ctrl && k == 'z') e.shiftKey ? again() : undo();
  else if (ctrl && k == 'y') again();
  else if (ctrl && k == 's') out(false);
  else if (!ctrl && k == 'arrowleft') step(-1);
  else if (!ctrl && k == 'arrowright') step(1);
  else return;
  e.preventDefault();
});

// Saat panel stiker/emoji/teks terbuka, pratinjau tetap bisa digeser, dicubit, dan di-scroll.
// Lapisan gelap (#shade) dilubangi tepat di atas kanvas.
const panelElemen = () => $('sheet').classList.contains('open') && !!$('tanda-elemen');

function lubangi() {
  const gelap = $('shade'), lembar = $('sheet');
  if (!panelElemen()) {
    gelap.style.clipPath = lembar.style.maxHeight = '';
    return;
  }
  const r = cv.getBoundingClientRect();
  gelap.style.clipPath = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${r.left}px ${r.top}px, ${r.right}px ${r.top}px, ${r.right}px ${r.bottom}px, ${r.left}px ${r.bottom}px, ${r.left}px ${r.top}px)`;
  // HP tegak: panel jangan sampai menutupi pratinjau
  lembar.style.maxHeight = matchMedia('(orientation: portrait)').matches
    ? Math.max(240, innerHeight - r.bottom - 8) + 'px' : '';
}

const bukaPanelDasar = open;
open = (k, i) => {
  bukaPanelDasar(k, i);
  if (k == 'item') $('sheet').append(el('span', { id: 'tanda-elemen', hidden: true }));
  lubangi();
};

new MutationObserver(lubangi).observe($('sheet'), { attributes: true, attributeFilter: ['class'], childList: true });
new ResizeObserver(lubangi).observe(cv);
addEventListener('resize', lubangi);
addEventListener('scroll', lubangi, { capture: true, passive: true });

// geser di area kosong tidak boleh mengganti desain saat panel terbuka
const gantiDesainDasar = step;
step = d => { if (!panelElemen()) gantiDesainDasar(d); };

// selesai menggeser elemen lain: panel ikut pindah ke elemen itu
cv.addEventListener('pointerup', () => {
  if (panelElemen() && moved && target && target.k == 'item') open('item', target.i);
});
// ketuk area kosong di pratinjau menutup panel
cv.addEventListener('click', () => { if (panelElemen() && !moved && !target) close(); });
// sentuhan yang terputus (klik kanan, pindah jendela) jangan dianggap masih menempel
cv.addEventListener('lostpointercapture', e => setTimeout(() => { delete P[e.pointerId]; }));

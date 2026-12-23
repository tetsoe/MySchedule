// Button for uploading a custom design
function panelUnggah() {
  return el('button', {
    className: 'big',
    textContent: L('Upload my own design', 'Unggah desain sendiri'),
    onclick: () => {
      if (S.tpl != 'unggah') pickTpl('unggah');
      pick('bg');
    }
  });
}

const bangunDasar = build;
build = () => {
  const y = scrollY;
  bangunDasar();
  if (tab == 0) $('m').querySelector('.big.utama').after(panelUnggah());
  scrollTo(0, y);
};

const pilihDasar = pickTpl;
pickTpl = k => {
  pilihDasar(k);
  build();
};

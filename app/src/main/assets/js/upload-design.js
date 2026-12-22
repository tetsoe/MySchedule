// Upload design: the user's image as background with the standard layout
T.unggah = {
  name: LANG == 'en' ? 'My Upload' : 'Desain Unggahan',
  cat: 0,
  pal: [
    ['#e9e4da', '#ffffff', '#222222', '#c8452d']
  ]
};
S.pal.unggah ||= [...T.unggah.pal[0]];

DRAW.unggah = ([dasar, kertas, tinta]) => {
  x.fillStyle = dasar;
  x.fillRect(0, 0, W, H);
  if (BG) {
    const k = Math.max(W / BG.width, H / BG.height);
    x.drawImage(BG, (W - BG.width * k) / 2, (H - BG.height * k) / 2, BG.width * k, BG.height * k);
    warnai();
  } else if (!EXPORT) {
    txt(LANG == 'en' ? 'Upload your design in the Design tab' : 'Unggah desainmu di menu Desain', W / 2, 70, 1700, 40, 'Poppins', tinta, 'center', true);
  }
  const bx = W * .36, by = H * .22, bw = W * .61, t = H * .74 / 7;
  const fx = W * .03, fw = W * .3, fh = H * .74;
  photo(fx, by, fw, fh, '#0000001a', tinta);
  hit('photo', fx, by, fw, fh);
  txt(S.title, bx + bw / 2, by - 40, bw, 88, 'Shrikhand', tinta, 'center');
  hit('title', bx, by - 130, bw, 110);
  S.rows.forEach((r, i) => {
    const y = by + i * t,
      m = y + t / 2 + t * .13;
    x.globalAlpha = .85;
    rect(bx, y + 4, bw, t - 8, kertas, 12);
    x.globalAlpha = 1;
    txt(r.day, bx + 20, m, bw * .24, 44, 'Poppins', tinta);
    txt(r.act || 'Offline', bx + bw * .29, m, bw * .46, 44, 'Josefin Sans', tinta);
    txt(off(r) ? '' : r.time, bx + bw - 20, m, bw * .21, 35, 'Space Mono', tinta, 'right');
    hit('row', bx, y, bw, t, i);
  });
};

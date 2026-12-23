// Languages: English (default) and Indonesian
const simpan = (k, v) => {
  try {
    if (v === undefined) return localStorage.getItem(k);
    localStorage.setItem(k, v)
  } catch (e) {
    return null
  }
};
let LANG = simpan('bahasa') || 'en';
const LOKAL = () => LANG == 'en' ? 'en-GB' : 'id-ID';
const KAMUS = (`Tambah gambar karakter=Add character picture|+ Ketuk untuk pilih foto=+ Tap to pick a photo|Simpan=Save|Bagikan=Share|Urungkan=Undo|Ulangi=Redo|Acak=Shuffle|Bantuan=Tutorial|Atur=Settings|Setelan=Settings|Desain=Design|Jadwal=Schedule|Hias=Decorate|Preset saya=My presets|Acak desain=Random design|Desain sendiri dari nol=Design from scratch|Warna siap pakai=Ready colors|Atur sendiri=Customize|Latar=Background|Kertas=Paper|Tulisan=Text|Aksen=Accent|Isi minggu ini=Fill this week|Isi minggu depan=Fill next week|Hapus semua isi=Clear everything|Libur=Off|Selesai=Done|Kegiatan=Activity|Jam (mis. 19.00 WIB)=Time (e.g. 19.00)|Hari=Day|Tanggal=Date|‹ Hari sebelumnya=‹ Previous day|Hari berikutnya ›=Next day ›|Ganti foto=Change photo|Posisi awal=Reset position|Hapus=Delete|Ukuran=Size|Putar=Rotate|Gandakan=Duplicate|Ke depan=Bring forward|Ke belakang=Send back|Warna=Color|Pekat=Saturation|Terang=Lightness|Kode warna=Color code|Font=Font|Judul=Title|Nama / akun=Name / account|Catatan=Notes|Foto karakter=Character photo|Teks bebas=Free text|Stiker=Sticker|+ Teks=+ Text|+ Stiker / logo=+ Sticker / logo|Latar sendiri=Your background|Pilih gambar latar=Choose background|Hapus latar=Remove background|Ketebalan latar=Background opacity|Font judul=Title font|Font isi=Body font|Ukuran tulisan=Text size|Art by (pembuat gambar karakter)=Art by (character artist)|Tambahkan (bisa digeser dan dicubit)=Add (drag and pinch)|Simpan preset sekarang=Save current preset|Scrapbook=Scrapbook|Papan=Board|Tiket=Ticket|Koran=Newspaper|Buku tulis=Notebook|Struk=Receipt|Menu kedai=Cafe menu|Peta rute=Route map` + `|Art by: tampil (ketuk untuk sembunyikan)=Art by: shown (tap to hide)|Art by: disembunyikan (ketuk untuk tampilkan)=Art by: hidden (tap to show)|Mentahan (ketuk untuk menambah, lalu geser di gambar)=Elements (tap to add, then drag)|Susun contoh otomatis=Arrange a sample|Daftar jadwal=Schedule list|Kartu satu hari=Single day card|Nama akun=Account name|Kotak=Box|Lingkaran=Circle|Garis=Line|Selotip=Tape|Balon kata=Speech bubble|Bintang=Star|Hati=Heart|Warna utama=Main color|Warna kotak=Box color|Warna latar=Background color|Warna kertas=Paper color|Warna tulisan=Text color|Warna aksen=Accent color|Tulisan baru=New text|Art by (pembuat gambar)=Art by (artist)|Perbesar foto di dalam bingkai=Zoom photo inside frame|Preset tersimpan=Preset saved|Preset dipakai=Preset applied|Preset=Preset|Foto karakter dan gambar latar tidak ikut disimpan.=Photos and background images are not saved.|Nama preset=Preset name|Hapus semua isi dan foto?=Clear all content and photos?|Penyimpanan penuh=Storage is full|Penyimpanan penuh. Pakai gambar yang lebih kecil atau kurangi stiker.=Storage is full. Use smaller images or fewer stickers.|Foto tidak bisa dibuka=Could not open the photo|Poster=Poster|PC Jadul=Retro PC|Papan Tulis=Blackboard|Swiss=Swiss|Komik=Comic|Keberangkatan=Departures|Menu Kafe=Cafe Menu|Kartu Pos=Postcard|Kaset=Cassette|Buku Tulis=Notebook|Mading=Bulletin Board|Spanduk Warung=Stall Banner|Kartu Absen=Time Card|Jemuran=Clothesline|Kalender Sobek=Tear-off Calendar|Cetak Biru=Blueprint|Rambu Jalan=Road Sign|Risograf=Risograph|Papan Skor=Scoreboard|Desain Sendiri=My Own Design|Kosong. Tambahkan mentahan di menu Hias.=Empty. Add elements in Decorate.|Ketuk untuk pilih foto=Tap to pick a photo|TERIMA KASIH SUDAH MENONTON=THANKS FOR WATCHING|~  menu minggu ini  ~=~  this week's menu  ~|EDISI MINGGUAN=WEEKLY EDITION|HARI=DAY|LIBUR=OFF|Menggambar=Drawing|Atur=Settings|Warna=Color|Senin=Monday|SENIN=MONDAY|Selasa=Tuesday|SELASA=TUESDAY|Rabu=Wednesday|RABU=WEDNESDAY|Kamis=Thursday|KAMIS=THURSDAY|Jumat=Friday|JUMAT=FRIDAY|Sabtu=Saturday|SABTU=SATURDAY|Minggu=Sunday|MINGGU=SUNDAY`).split('|').map(s => s.split('='));
const EN = new Map(KAMUS),
  HARI = ['Senin,Monday', 'Selasa,Tuesday', 'Rabu,Wednesday', 'Kamis,Thursday', 'Jumat,Friday', 'Sabtu,Saturday', 'Minggu,Sunday'].map(s => s.split(','));

function terjemah(n) {
  if (n.nodeType == 3) {
    const v = EN.get(n.data.trim());
    if (LANG == 'en' && v && v != n.data) n.data = v
  } else {
    if (n.placeholder && LANG == 'en') n.placeholder = EN.get(n.placeholder) || n.placeholder;
    n.childNodes.forEach(terjemah)
  }
}
new MutationObserver(m => m.forEach(r => {
  r.addedNodes.forEach(terjemah);
  if (r.type == 'characterData') terjemah(r.target)
})).observe(document.body, {
  childList: true,
  subtree: true,
  characterData: true
});

function isiBawaan() {
  const i = LANG == 'en' ? 1 : 0;
  S.rows.forEach(r => HARI.forEach(h => {
    if (h.includes(r.day)) r.day = h[i]
  }));
  const ganti = (k, a, b) => {
    if (S[k] == (i ? a : b)) S[k] = i ? b : a
  };
  ganti('title', 'Jadwal Minggu Ini', 'This Week');
  ganti('name', '@namakamu', '@yourname');
  ganti('notes', 'Jadwal bisa berubah sewaktu-waktu', 'Schedule may change at any time')
}
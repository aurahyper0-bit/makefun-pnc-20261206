// The three scenes of Pasar Pagi Lombok: the vegetable market, the fabric shop and the
// beach coffee stall. Each scene lists its clickable hotspots in the order they are tested:
// items on the shopping list, the vendor to talk to, playful decoys, and the arrows that move
// between scenes. Rectangles are in the 1280x720 logical playfield and match what the
// renderer paints at the same coordinates, so a hotspot always sits on the thing it names.

export const SCENES = [
  {
    id: 'market',
    name: 'Pasar Sayur',
    intro: 'Pasar sayur pagi ini ramai. Cari cabai merah dan mangga di sini.',
    vendor: { name: 'Ibu Sari', lines: [
      'Cabai merahku paling pedas se-Lombok, Nak!',
      'Mangga harum manis, baru petik pagi tadi.',
      'Kalau kehabisan, tanya Pak Budi di kios kain, ya.',
    ] },
    hotspots: [
      { id: 'chili', kind: 'item', x: 235, y: 335, w: 130, h: 105, label: 'Cabai Merah',
        found: 'Dapat! Cabai merah sudah masuk keranjang.' },
      { id: 'mango', kind: 'item', x: 700, y: 375, w: 140, h: 110, label: 'Mangga',
        found: 'Dapat! Mangga harum manis, wanginya sampai sini.' },
      { id: 'rice', kind: 'decoy', x: 455, y: 430, w: 100, h: 100, label: 'Karung Beras',
        lines: ['Berasnya masih penuh, bukan itu yang dicari.'] },
      { id: 'tomato', kind: 'decoy', x: 1000, y: 350, w: 120, h: 100, label: 'Tomat',
        lines: ['Tomat segar, tapi tidak ada di daftar belanja.'] },
      { id: 'chicken', kind: 'decoy', x: 1010, y: 440, w: 120, h: 100, label: 'Ayam',
        lines: ['Ayamnya lari-lari, jangan dikejar!'] },
      { id: 'talk', kind: 'talk', x: 560, y: 315, w: 130, h: 230, label: 'Ibu Sari' },
      { id: 'nav-right', kind: 'nav', dir: 1, x: 1185, y: 300, w: 70, h: 100, label: 'Ke Kios Kain' },
    ],
  },
  {
    id: 'fabric',
    name: 'Kios Kain',
    intro: 'Kios kain Pak Budi — kain tenunnya tergantung di depan.',
    vendor: { name: 'Pak Budi', lines: [
      'Tenun ini ditenun tangan, motifnya khas Sasak.',
      'Kain bagus untuk selamatan, Nak.',
      'Kopi paling enak ada di warung Kakek Dayat di pantai.',
    ] },
    hotspots: [
      { id: 'tenun', kind: 'item', x: 565, y: 170, w: 140, h: 230, label: 'Kain Tenun',
        found: 'Dapat! Kain tenun Sasak, motifnya cantik.' },
      { id: 'sarong', kind: 'decoy', x: 180, y: 430, w: 130, h: 110, label: 'Sarung',
        lines: ['Sarungnya bagus, tapi daftarnya minta kain tenun.'] },
      { id: 'loom', kind: 'decoy', x: 950, y: 350, w: 170, h: 160, label: 'Alat Tenun',
        lines: ['Alat tenun Pak Budi, sudah turun-temurun.'] },
      { id: 'talk', kind: 'talk', x: 370, y: 315, w: 130, h: 230, label: 'Pak Budi' },
      { id: 'nav-left', kind: 'nav', dir: -1, x: 5, y: 300, w: 70, h: 100, label: 'Ke Pasar Sayur' },
      { id: 'nav-right', kind: 'nav', dir: 1, x: 1185, y: 300, w: 70, h: 100, label: 'Ke Pantai' },
    ],
  },
  {
    id: 'beach',
    name: 'Pantai & Warung Kopi',
    intro: 'Pantai dan warung kopi Kakek Dayat — kopi dan kelapa ada di sini.',
    vendor: { name: 'Kakek Dayat', lines: [
      'Kopi Lombok, disangrai di atas tungku kayu.',
      'Kelapa mudanya manis, baru dipetik.',
      'Selamatan nanti sore pasti ramai!',
    ] },
    hotspots: [
      { id: 'coffee', kind: 'item', x: 585, y: 375, w: 130, h: 110, label: 'Kopi Lombok',
        found: 'Dapat! Kopi Lombok, aromanya kuat sekali.' },
      { id: 'coconut', kind: 'item', x: 925, y: 440, w: 140, h: 100, label: 'Kelapa Muda',
        found: 'Dapat! Kelapa muda, airnya segar.' },
      { id: 'palm', kind: 'decoy', x: 70, y: 170, w: 150, h: 320, label: 'Pohon Kelapa',
        lines: ['Pohon kelapa ini sudah tua, tapi buahnya masih manis.'] },
      { id: 'boat', kind: 'decoy', x: 950, y: 190, w: 160, h: 90, label: 'Perahu',
        lines: ['Perahu nelayan, baru pulang melaut.'] },
      { id: 'talk', kind: 'talk', x: 360, y: 315, w: 130, h: 230, label: 'Kakek Dayat' },
      { id: 'nav-left', kind: 'nav', dir: -1, x: 5, y: 300, w: 70, h: 100, label: 'Ke Kios Kain' },
    ],
  },
];

export const INTRO_LINE = 'Pagi, Nak! Bantu Ibu Ratna belanja untuk selamatan nanti sore, ya. Lima barang di daftar ini — klik barangnya kalau ketemu!';
export const ALREADY_LINE = 'Itu sudah ada di keranjang.';
export const WIN_LINE = 'Semua barang ketemu! Selamatan nanti sore bisa jalan. Terima kasih, Nak!';

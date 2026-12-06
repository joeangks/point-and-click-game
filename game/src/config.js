// Kopi Senja — every tuning number, colour and piece of text in one place.
// The scene is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;

export const PALETTE = {
  skyTop: '#1d1440',
  skyMid: '#4a2560',
  skyLow: '#c65a3a',
  horizon: '#e8915a',
  ground: '#241a20',
  stallWood: '#6b4423',
  stallWoodDark: '#4a2d16',
  awningA: '#0f766e',
  awningB: '#f5e6c8',
  counterTop: '#8a5a2e',
  lanternGlow: '#ffb347',
  text: '#fdf6e3',
  muted: '#cbb89a',
  dialogueBg: '#1e1420',
  dialogueBorder: '#e8915a',
  inventoryBg: '#171019',
  hotspotRing: '#ffd166',
  steam: 'rgba(245, 240, 225, 0.75)',
  flameA: '#ff9f1c',
  flameB: '#ff5e3a',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';

// Hotspot rectangles in logical coordinates, with the label the cursor shows.
export const HOTSPOTS = [
  { id: 'kettle', label: 'Ketel & Kompor', x: 96, y: 300, w: 190, h: 170 },
  { id: 'radio', label: 'Radio Tua', x: 560, y: 390, w: 130, h: 90 },
  { id: 'sugar', label: 'Karung Gula Aren', x: 330, y: 330, w: 110, h: 130 },
  { id: 'drawer', label: 'Laci Kayu', x: 880, y: 500, w: 150, h: 80 },
  { id: 'mbah', label: 'Mbah Sastro', x: 1010, y: 210, w: 170, h: 260 },
];

// Inventory items, keyed by id. `start` marks the two objects Rani carries in.
export const ITEMS = {
  coin: { id: 'coin', name: 'Koin Tua', blurb: 'Koin kuno peninggalan ayah.' },
  matches: { id: 'matches', name: 'Korek Api', blurb: 'Korek kayu, masih penuh.' },
  key: { id: 'key', name: 'Kunci Kuningan', blurb: 'Kunci kecil berkarat hijau.' },
  recipe: { id: 'recipe', name: 'Resep Kopi Senja', blurb: 'Tulisan tangan Mbah Sastro.' },
  sugar: { id: 'sugar', name: 'Gula Aren', blurb: 'Sebongkah gula aren manis.' },
  coffee: { id: 'coffee', name: 'Kopi Senja', blurb: 'Secangkir kopi hangat, mengepul.' },
};

export const START_INVENTORY = ['coin', 'matches'];

// Mbah Sastro remembers what Rani has done: each line is picked by the flags.
export const MBAH_LINES = {
  greeting: 'Selamat malam, Nak Rani. Kopi Senja terakhirku… resepnya hilang di laci ini.',
  afterKey: 'Kunci itu! Dulu kusembunyikan di belakang radio supaya tidak dicuri tikus.',
  afterRecipe: 'Itu dia resepnya! Gula aren, api kecil, dan jangan lupa… diseduh dengan sabar.',
  afterSugar: 'Gula arennya manis, Nak. Ayahmu dulu selalu minta tambah satu bongkah.',
  afterFire: 'Apinya sudah menyala. Dengar desis ketel itu — malam ini akan harum.',
  afterBrew: 'Harumnya… persis seperti dulu. Sajikan padaku, Nak, sebelum dingin.',
  served: 'Ahh… inilah Kopi Senja. Terima kasih, Nak. Malam ini pasar terasa lengkap.',
  coinRefused: 'Simpan saja koin ayahmu itu, Nak. Kenangan tidak untuk dibelanjakan.',
};

export const NARRATION = {
  drawerLocked: 'Laci terkunci. Kuncinya entah di mana…',
  drawerOpened: 'Krek! Di dalam laci: selembar resep bertuliskan tangan.',
  radioStatic: 'Radio hanya mendesis. Di belakangnya ada sesuatu yang mengkilap…',
  radioKey: 'Sebuah kunci kuningan terselip di belakang radio!',
  sugarEmpty: 'Karung gula sudah kosong. Mbah Sastro menjual gula aren sebongkah koin.',
  sugarBought: 'Sebongkah gula aren berpindah tangan. Mbah mengangguk pelan.',
  stoveCold: 'Kompornya dingin. Perlu api.',
  stoveLit: 'Korek menyala — api kecil menjilat dasar ketel.',
  kettleReady: 'Air mendidih! Sekarang resepnya: gula aren dulu, lalu seduh.',
  brewed: 'Kopi Senja terseduh. Uapnya naik, wangi gula aren memenuhi warung.',
  needRecipe: 'Ketel sudah panas, tapi tanpa resep aku takut salah takaran.',
  needSugar: 'Resepnya bilang: gula aren dulu sebelum diseduh.',
  needFire: 'Airnya masih dingin. Nyalakan kompor dulu.',
  wrongUse: 'Itu tidak cocok di sini.',
  talkFirst: 'Mbah Sastro menatapmu dari balik meja. "Malam, Nak Rani."',
};

export const ENDING_TITLE = 'KOPI SENJA TERSEDIA';
export const ENDING_LINE = 'Mbah Sastro menyeruput perlahan. Radio tua itu tiba-tiba bernyanyi. Malam pun lengkap.';

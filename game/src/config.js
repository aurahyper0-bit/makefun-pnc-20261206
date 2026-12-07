// Every tuning number, colour and item definition in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends on
// the screen size. "Pasar Pagi Lombok": help Ibu Ratna find five shopping-list items for the
// family feast (selamatan) across three scenes: the vegetable market, the fabric shop and the
// beach coffee stall.

export const FIELD = { width: 1280, height: 720, groundY: 540 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** The five things on the shopping list, in the order they appear on it. */
export const ITEMS = [
  { id: 'chili', name: 'Cabai Merah', scene: 0, blurb: 'Pedasnya paling nendang se-Lombok.' },
  { id: 'mango', name: 'Mangga Harum Manis', scene: 0, blurb: 'Baru petik pagi tadi, wanginya manis.' },
  { id: 'tenun', name: 'Kain Tenun Sasak', scene: 1, blurb: 'Ditenun tangan, motif khas Sasak.' },
  { id: 'coffee', name: 'Kopi Lombok', scene: 2, blurb: 'Disangrai di atas tungku kayu.' },
  { id: 'coconut', name: 'Kelapa Muda', scene: 2, blurb: 'Airnya segar, dagingnya lembut.' },
];

export const ITEM_IDS = ITEMS.map((item) => item.id);

export const PALETTE = {
  backdrop: '#2b1d16',
  // Morning sky over the market.
  skyTop: '#ffd9a0',
  skyMid: '#ffeecf',
  skyBottom: '#cfe8f5',
  sun: '#ffdf6b',
  sunGlow: 'rgba(255, 214, 90, 0.45)',
  mountainFar: '#9aa8c8',
  mountainNear: '#6f7fa8',
  cloud: 'rgba(255, 255, 255, 0.9)',
  // Ground and wood.
  dirt: '#c89b6a',
  dirtDark: '#a87c4f',
  sand: '#ecd3a0',
  sandDark: '#d9b878',
  wood: '#7a4a2b',
  woodLight: '#9c6a3d',
  woodDark: '#5d3620',
  // Sea and beach.
  seaTop: '#7fd0e8',
  seaDeep: '#2f8fc0',
  foam: 'rgba(255, 255, 255, 0.75)',
  // Stalls.
  awningRed: '#d94f3d',
  awningCream: '#fff3dd',
  awningTeal: '#2f8f7a',
  clothGold: '#e8a93d',
  clothRed: '#c0392b',
  clothTeal: '#1f7a6d',
  clothPurple: '#7a4a9e',
  // People.
  skin: '#c98d5f',
  skinDark: '#a06a42',
  kebaya: '#8e44ad',
  scarf: '#e75480',
  batik: '#2e6f8e',
  peci: '#2b2b2b',
  shirtWhite: '#f2ead8',
  sarong: '#3d6b4f',
  hatStraw: '#e3c878',
  hairGrey: '#e8e4da',
  // UI.
  panel: 'rgba(43, 29, 22, 0.88)',
  panelEdge: '#e8a93d',
  parchment: '#f7e8c8',
  parchmentEdge: '#b98d4f',
  text: '#fff8ea',
  textDark: '#3a2a1a',
  muted: '#c9b18a',
  gold: '#e8a93d',
  hotspot: '#ffd94d',
  hotspotHover: '#fff3a0',
  check: '#4caf50',
  danger: '#d94f3d',
};

export const LIST_TITLE = 'Daftar Belanja';
export const LIST_SUBTITLE = 'Selamatan keluarga — sore ini';

/** Where the best (fastest) finish is kept between visits (this browser only). */
export const BEST_KEY = 'pasar-pagi-lombok.best-seconds';

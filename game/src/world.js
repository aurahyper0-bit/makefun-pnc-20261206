// The game's rules and state, with no drawing and no browser in it: the screen the player
// is on, which scene, what is already in the basket, the dialogue line, the timer, and the
// sparkle burst a collected item makes. click() takes a point in the 1280x720 logical field
// and answers what changed, so the caller can announce it without the world knowing about
// screens or sound. Nothing here allocates after createWorld returns, except the sparkles.

import { FIELD, ITEM_IDS } from './config.js';
import { ALREADY_LINE, INTRO_LINE, SCENES, WIN_LINE } from './scenes.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

const DIALOGUE_HOLD = 4;

function pointIn(hotspot, x, y) {
  return x >= hotspot.x && x < hotspot.x + hotspot.w && y >= hotspot.y && y < hotspot.y + hotspot.h;
}

export function createWorld() {
  const state = {
    screen: SCREEN_TITLE,
    scene: 0,
    collected: [],
    dialogue: { speaker: 'Ibu Ratna', text: 'Selamat datang di Pasar Pagi Lombok!' },
    talkIndex: 0,
    decoyIndex: {},
    time: 0,
    winTime: 0,
    sparkles: [],
    hover: null,
    elapsed: 0,
  };

  function reset() {
    state.screen = SCREEN_TITLE;
    state.scene = 0;
    state.collected = [];
    state.dialogue = { speaker: 'Ibu Ratna', text: 'Selamat datang di Pasar Pagi Lombok!' };
    state.talkIndex = 0;
    state.decoyIndex = {};
    state.time = 0;
    state.winTime = 0;
    state.sparkles = [];
    state.hover = null;
    state.elapsed = 0;
  }

  function say(speaker, text) {
    state.dialogue = { speaker, text };
    state.elapsed = 0;
  }

  function burst(x, y, color) {
    for (let index = 0; index < 18; index += 1) {
      const angle = (index / 18) * Math.PI * 2;
      const speed = 60 + (index % 5) * 26;
      state.sparkles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        life: 0.7,
        max: 0.7,
        color,
        size: 3 + (index % 3) * 2,
      });
    }
  }

  function collect(hotspot) {
    state.collected.push(hotspot.id);
    burst(hotspot.x + hotspot.w / 2, hotspot.y + hotspot.h / 2, '#ffd94d');
    if (state.collected.length >= ITEM_IDS.length) {
      state.winTime = state.time;
      state.screen = SCREEN_WIN;
      say('Ibu Ratna', WIN_LINE);
    } else {
      say('Kamu', hotspot.found);
    }
  }

  function sceneHotspots() {
    return SCENES[state.scene].hotspots;
  }

  /** The hotspot under a point, or null. Talk and items win over decoys where rects touch. */
  function hotspotAt(x, y) {
    const list = sceneHotspots();
    for (const hotspot of list) {
      if ((hotspot.kind === 'item' || hotspot.kind === 'talk') && pointIn(hotspot, x, y)) return hotspot;
    }
    for (const hotspot of list) {
      if (pointIn(hotspot, x, y)) return hotspot;
    }
    return null;
  }

  function clickInventory(x, y) {
    if (y < 644 || y > FIELD.height - 8) return false;
    const slot = Math.floor((x - (FIELD.width / 2 - 5 * 52)) / 52);
    if (slot < 0 || slot >= ITEM_IDS.length) return false;
    const id = ITEM_IDS[slot];
    if (!state.collected.includes(id)) return false;
    const defs = { chili: 'Cabai merah — pedasnya nendang.', mango: 'Mangga harum manis — baru petik.', tenun: 'Kain tenun Sasak — motif khas.', coffee: 'Kopi Lombok — disangrai di tungku.', coconut: 'Kelapa muda — airnya segar.' };
    say('Keranjang', defs[id]);
    return true;
  }

  /**
   * One click in logical coordinates. Returns 'start', 'restart', 'collect', 'talk',
   * 'decoy', 'move', 'inventory' or 'none' so the caller can react.
   */
  function click(x, y) {
    if (state.screen === SCREEN_TITLE) {
      state.screen = SCREEN_PLAY;
      say('Ibu Ratna', INTRO_LINE);
      return 'start';
    }
    if (state.screen === SCREEN_WIN) {
      if (x >= 490 && x < 790 && y >= 520 && y < 580) {
        reset();
        return 'restart';
      }
      return 'none';
    }
    if (clickInventory(x, y)) return 'inventory';
    const hotspot = hotspotAt(x, y);
    if (hotspot === null) return 'none';
    if (hotspot.kind === 'nav') {
      state.scene = Math.min(SCENES.length - 1, Math.max(0, state.scene + hotspot.dir));
      state.talkIndex = 0;
      say(SCENES[state.scene].vendor.name, SCENES[state.scene].intro);
      return 'move';
    }
    if (hotspot.kind === 'item') {
      if (state.collected.includes(hotspot.id)) {
        say('Kamu', ALREADY_LINE);
        return 'talk';
      }
      collect(hotspot);
      return 'collect';
    }
    if (hotspot.kind === 'talk') {
      const scene = SCENES[state.scene];
      say(scene.vendor.name, scene.vendor.lines[state.talkIndex % scene.vendor.lines.length]);
      state.talkIndex += 1;
      return 'talk';
    }
    const seen = state.decoyIndex[hotspot.id] ?? 0;
    say(hotspot.label, hotspot.lines[seen % hotspot.lines.length]);
    state.decoyIndex[hotspot.id] = seen + 1;
    return 'decoy';
  }

  /** One fixed step: the timer and the sparkles. The dialogue line fades back after a while. */
  function step(dt) {
    if (state.screen === SCREEN_PLAY) state.time += dt;
    state.elapsed += dt;
    for (let index = state.sparkles.length - 1; index >= 0; index -= 1) {
      const spark = state.sparkles[index];
      spark.life -= dt;
      if (spark.life <= 0) {
        state.sparkles.splice(index, 1);
        continue;
      }
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      spark.vy += 260 * dt;
    }
    if (state.screen === SCREEN_PLAY && state.elapsed > DIALOGUE_HOLD && state.dialogue.speaker !== 'Ibu Ratna') {
      state.dialogue = { speaker: 'Ibu Ratna', text: 'Lima barang di daftar — klik barangnya kalau ketemu!' };
      state.elapsed = 0;
    }
  }

  return { state, reset, click, step, hotspotAt, sceneHotspots };
}

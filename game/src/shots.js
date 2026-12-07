// The screenshot scenes behind ?shot=market|fabric|beach|win. Each one sets the real world
// to a mid-game state — some items already in the basket, a dialogue line showing, the vendor
// in frame — so the frame is what a short game really looks like and the same seed always
// gives the same frame. The cover (market) shows two items collected, three usable hotspots,
// the vendor's dialogue and an inventory strip with two objects in it.

import { SCREEN_PLAY, SCREEN_WIN } from './world.js';

const SHOT_STATES = {
  market: { scene: 0, collected: ['chili', 'mango'], speaker: 'Ibu Sari', line: 'Mangga harum manis, baru petik pagi tadi. Dua barang sudah ketemu — tiga lagi!' },
  fabric: { scene: 1, collected: ['chili', 'mango', 'tenun'], speaker: 'Pak Budi', line: 'Tenun ini ditenun tangan, motifnya khas Sasak. Bagus untuk selamatan!' },
  beach: { scene: 2, collected: ['chili', 'mango', 'tenun', 'coffee'], speaker: 'Kakek Dayat', line: 'Kopi Lombok sudah ketemu — tinggal kelapa muda di tumpukan sana!' },
  win: { scene: 2, collected: ['chili', 'mango', 'tenun', 'coffee', 'coconut'], speaker: 'Ibu Ratna', line: 'Semua barang ketemu! Selamatan nanti sore bisa jalan. Terima kasih, Nak!' },
};

/** Set `world` to the named scene and return the screen to draw over it. */
export function stageShot(name, world) {
  const shot = SHOT_STATES[name] ?? SHOT_STATES.market;
  world.state.scene = shot.scene;
  world.state.collected = [...shot.collected];
  world.state.time = 42 + shot.collected.length * 31;
  world.state.dialogue = { speaker: shot.speaker, text: shot.line };
  world.state.elapsed = 0;
  if (name === 'win') {
    world.state.screen = SCREEN_WIN;
    world.state.winTime = world.state.time;
  } else {
    world.state.screen = SCREEN_PLAY;
  }
  return world.state.screen;
}

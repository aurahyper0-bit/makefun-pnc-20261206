// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The game moves between three screens: title, play and win. Clicks go through the
// world's rules; the best (fastest) finish is kept in localStorage when the browser allows
// it, and the page never needs the network.
//
// ?shot=market|fabric|beach|win (with &seed=N, ignored — the scenes are fixed) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady for a
// screenshot. window.__gameState reports the live state for automated play-testing.

import { BEST_KEY, STEP } from './config.js';
import { createWorld, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';
import { ACTION_CLICK, ACTION_CONFIRM, ACTION_LEFT, ACTION_RIGHT, ACTION_TITLE, createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '', 10) || null;
  } catch {
    return null;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best time then lasts this visit only.
  }
}

function runShot(name) {
  const screen = stageShot(name, world);
  // A staged win is its own first finish, so its best time is its own time — never a
  // leftover from an earlier play-through in the same browser profile.
  const best = name === 'win' ? Math.floor(world.state.winTime) : readBest();
  let painted = 0;
  function paint() {
    renderer.draw(world.state, 1.2, best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
  void screen;
}

function runGame() {
  const input = createInput(canvas, renderer.toLogical, (point) => {
    if (world.state.screen !== SCREEN_PLAY) {
      world.state.hover = null;
      return;
    }
    const hotspot = world.hotspotAt(point.x, point.y);
    world.state.hover = hotspot === null ? null : hotspot.id;
    canvas.style.cursor = hotspot === null ? 'default' : 'pointer';
  });
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function handleActions() {
    const actions = input.takeActions();
    const point = input.takePoint();
    if (actions & ACTION_CLICK && point !== null) {
      const result = world.click(point.x, point.y);
      if (result === 'collect') {
        announce(world.state.dialogue.text);
        if (world.state.screen === SCREEN_WIN) {
          const seconds = Math.floor(world.state.winTime);
          if (best === null || seconds < best) {
            best = seconds;
            saveBest(best);
          }
        }
      } else if (result === 'start') announce('Playing. Find the five items on the list.');
      else if (result === 'restart') announce('A new game. Find the five items on the list.');
      else if (result !== 'none') announce(world.state.dialogue.text);
    } else if (actions & ACTION_CONFIRM) {
      if (world.state.screen === SCREEN_TITLE) {
        world.click(FIELD_CENTER_X, FIELD_CENTER_Y);
        announce('Playing. Find the five items on the list.');
      } else if (world.state.screen === SCREEN_WIN) {
        world.click(640, 550);
        announce('A new game. Find the five items on the list.');
      }
    }
    if (world.state.screen === SCREEN_PLAY) {
      if (actions & ACTION_LEFT) world.click(40, 350);
      else if (actions & ACTION_RIGHT) world.click(1240, 350);
    }
    if (actions & ACTION_TITLE && world.state.screen === SCREEN_PLAY) {
      world.state.screen = SCREEN_TITLE;
      announce('Title screen.');
    }
  }

  function step() {
    world.step(STEP);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    while (accumulator >= STEP) {
      step();
      accumulator -= STEP;
    }
    renderer.draw(world.state, now / 1000, best);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) accumulator = 0;
  });

  window.__gameState = () => ({
    screen: world.state.screen,
    scene: world.state.scene,
    collected: [...world.state.collected],
    dialogue: { ...world.state.dialogue },
    hover: world.state.hover,
    time: Math.floor(world.state.time),
  });

  announce('Pasar Pagi Lombok. Click anywhere to start.');
  requestAnimationFrame(frame);
}

const FIELD_CENTER_X = 640;
const FIELD_CENTER_Y = 360;

if (shot) runShot(shot);
else runGame();

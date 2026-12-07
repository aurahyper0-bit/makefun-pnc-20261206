// Drawing only: the world's state in, pixels out. The 1280x720 playfield is scaled to fit
// the window and centred, the margin filled with the backdrop colour. Every scene is painted
// with canvas shapes — morning sky, Rinjani, market stalls, hanging cloth, sea and sand —
// and the characters are flat figures who read by silhouette. The dialogue bar, the shopping
// list and the inventory strip are drawn on top of the scene.

import { FIELD, FONT, ITEMS, LIST_SUBTITLE, LIST_TITLE, PALETTE } from './config.js';
import { SCENES } from './scenes.js';
import { SCREEN_TITLE, SCREEN_WIN } from './world.js';

const DIALOGUE = { x: 190, y: 548, w: 900, h: 88 };
const INVENTORY = { y: 644, h: 68, slot: 52 };
const WIN_BUTTON = { x: 490, y: 520, w: 300, h: 60 };

function rr(context, x, y, w, h, r) {
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + w, y, x + w, y + h, r);
  context.arcTo(x + w, y + h, x, y + h, r);
  context.arcTo(x, y + h, x, y, r);
  context.arcTo(x, y, x + w, y, r);
  context.closePath();
}

function formatTime(seconds) {
  const total = Math.floor(seconds);
  const minutes = String(Math.floor(total / 60)).padStart(2, '0');
  const secs = String(total % 60).padStart(2, '0');
  return `${minutes}:${secs}`;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const fonts = new Map();

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, weight) {
    const key = `${weight ?? ''}${size}`;
    if (!fonts.has(key)) fonts.set(key, `${weight ?? ''} ${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align ?? 'left';
    context.fillText(value, x, y);
  }

  function wrapLines(value, maxWidth, size, weight) {
    const key = `${weight ?? ''}${size}`;
    if (!fonts.has(key)) fonts.set(key, `${weight ?? ''} ${size}px ${FONT}`);
    context.font = fonts.get(key);
    const words = value.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const test = line === '' ? word : `${line} ${word}`;
      if (context.measureText(test).width > maxWidth && line !== '') {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line !== '') lines.push(line);
    return lines;
  }

  function ellipse(cx, cy, rx, ry, color) {
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    context.fill();
  }

  function circle(cx, cy, r, color) {
    ellipse(cx, cy, r, r, color);
  }

  function rect(x, y, w, h, color) {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  }

  function shadow(cx, feetY, rx) {
    ellipse(cx, feetY + 4, rx, 7, 'rgba(60, 30, 10, 0.25)');
  }

  // ---- sky, sea and mountains ----

  function skyAndSun(t) {
    const gradient = context.createLinearGradient(0, 0, 0, 380);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(0.55, PALETTE.skyMid);
    gradient.addColorStop(1, PALETTE.skyBottom);
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, 400);
    circle(1085, 88, 46, PALETTE.sunGlow);
    circle(1085, 88, 34, PALETTE.sun);
    for (let index = 0; index < 3; index += 1) {
      const baseX = [180, 620, 980][index];
      const cx = ((baseX + t * (6 + index * 3)) % 1500) - 110;
      const cy = [70, 120, 55][index];
      ellipse(cx, cy, 62, 18, PALETTE.cloud);
      ellipse(cx + 34, cy + 6, 44, 14, PALETTE.cloud);
      ellipse(cx - 38, cy + 7, 36, 12, PALETTE.cloud);
    }
  }

  function mountain(cx, baseY, w, h, color, snow) {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(cx - w / 2, baseY);
    context.lineTo(cx, baseY - h);
    context.lineTo(cx + w / 2, baseY);
    context.closePath();
    context.fill();
    if (snow) {
      context.fillStyle = '#ffffff';
      context.beginPath();
      context.moveTo(cx - w * 0.13, baseY - h * 0.74);
      context.lineTo(cx, baseY - h);
      context.lineTo(cx + w * 0.13, baseY - h * 0.74);
      context.lineTo(cx + w * 0.05, baseY - h * 0.62);
      context.lineTo(cx, baseY - h * 0.7);
      context.lineTo(cx - w * 0.05, baseY - h * 0.62);
      context.closePath();
      context.fill();
    }
  }

  function dirtGround() {
    rect(0, 380, FIELD.width, 168, PALETTE.dirt);
    rect(0, 380, FIELD.width, 10, PALETTE.dirtDark);
    for (let index = 0; index < 60; index += 1) {
      const px = (index * 197) % FIELD.width;
      const py = 396 + ((index * 89) % 130);
      circle(px, py, 2.5, 'rgba(90, 55, 25, 0.25)');
    }
    rect(0, 532, FIELD.width, 8, 'rgba(90, 55, 25, 0.35)');
  }

  // ---- market furniture ----

  function awning(x, y, w, h, colorA, colorB) {
    const stripes = 8;
    for (let index = 0; index < stripes; index += 1) {
      rect(x + (w / stripes) * index, y, w / stripes + 1, h, index % 2 === 0 ? colorA : colorB);
    }
    context.strokeStyle = 'rgba(60, 30, 10, 0.4)';
    context.lineWidth = 2;
    context.strokeRect(x, y, w, h);
    for (let index = 0; index <= stripes; index += 1) {
      const sx = x + (w / stripes) * index;
      context.beginPath();
      context.moveTo(sx, y + h);
      context.lineTo(sx, y + h + 12);
      context.lineTo(sx + w / stripes / 2, y + h + 18);
      context.lineTo(sx + w / stripes, y + h + 12);
      context.closePath();
      context.fillStyle = index % 2 === 0 ? colorA : colorB;
      context.fill();
    }
  }

  function post(x, yTop, yBottom) {
    rect(x - 5, yTop, 10, yBottom - yTop, PALETTE.woodDark);
  }

  function table(x, y, w) {
    rect(x, y, w, 16, PALETTE.woodLight);
    rect(x + 8, y + 16, 10, 62, PALETTE.wood);
    rect(x + w - 18, y + 16, 10, 62, PALETTE.wood);
  }

  function basket(cx, cy, w, color) {
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(cx, cy, w / 2, w / 4.4, 0, 0, Math.PI);
    context.fill();
    context.fillStyle = 'rgba(60, 30, 10, 0.35)';
    context.beginPath();
    context.ellipse(cx, cy - 2, w / 2, w / 5.2, 0, Math.PI, Math.PI * 2);
    context.fill();
  }

  function chiliPile(cx, cy) {
    for (let index = 0; index < 9; index += 1) {
      const ox = (index % 3) * 26 - 26;
      const oy = Math.floor(index / 3) * 12 - 14;
      context.strokeStyle = '#c0392b';
      context.lineWidth = 7;
      context.lineCap = 'round';
      context.beginPath();
      context.moveTo(cx + ox - 12, cy + oy);
      context.quadraticCurveTo(cx + ox, cy + oy + 10, cx + ox + 12, cy + oy - 4);
      context.stroke();
      context.strokeStyle = '#2e7d32';
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(cx + ox + 12, cy + oy - 4);
      context.lineTo(cx + ox + 16, cy + oy - 10);
      context.stroke();
    }
  }

  function fruitPile(cx, cy, color, count) {
    for (let index = 0; index < count; index += 1) {
      const ox = (index % 4) * 24 - 36;
      const oy = Math.floor(index / 4) * -16;
      circle(cx + ox, cy + oy, 13, color);
      context.fillStyle = 'rgba(255, 255, 255, 0.25)';
      circle(cx + ox - 4, cy + oy - 4, 4, 'rgba(255, 255, 255, 0.25)');
    }
  }

  function sack(cx, cy, w, h, color, label) {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(cx - w / 2, cy - h / 2 + 14);
    context.quadraticCurveTo(cx - w / 2 - 8, cy, cx - w / 2, cy + h / 2);
    context.lineTo(cx + w / 2, cy + h / 2);
    context.quadraticCurveTo(cx + w / 2 + 8, cy, cx + w / 2, cy - h / 2 + 14);
    context.quadraticCurveTo(cx, cy - h / 2 - 12, cx - w / 2, cy - h / 2 + 14);
    context.fill();
    context.strokeStyle = 'rgba(60, 30, 10, 0.4)';
    context.lineWidth = 2;
    context.stroke();
    if (label) text(label, cx, cy + 4, 15, '#5d3620', 'center', 'bold');
  }

  function chicken(cx, cy) {
    ellipse(cx, cy, 34, 22, '#f5f0e6');
    circle(cx + 30, cy - 22, 13, '#f5f0e6');
    context.fillStyle = '#d94f3d';
    context.beginPath();
    context.moveTo(cx + 26, cy - 34);
    context.lineTo(cx + 30, cy - 42);
    context.lineTo(cx + 34, cy - 34);
    context.closePath();
    context.fill();
    context.fillStyle = '#e8a93d';
    context.beginPath();
    context.moveTo(cx + 42, cy - 22);
    context.lineTo(cx + 52, cy - 18);
    context.lineTo(cx + 42, cy - 16);
    context.closePath();
    context.fill();
    circle(cx + 34, cy - 24, 2.5, '#222');
    context.strokeStyle = '#c0392b';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(cx - 28, cy - 8);
    context.lineTo(cx - 44, cy - 22);
    context.moveTo(cx - 26, cy - 2);
    context.lineTo(cx - 40, cy - 12);
    context.stroke();
    context.strokeStyle = '#e8a93d';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(cx - 10, cy + 20);
    context.lineTo(cx - 10, cy + 32);
    context.moveTo(cx + 8, cy + 20);
    context.lineTo(cx + 8, cy + 32);
    context.stroke();
  }

  // ---- characters: flat figures with a clear silhouette ----

  function drawIbuSari(cx, feetY) {
    shadow(cx, feetY, 56);
    context.fillStyle = PALETTE.kebaya;
    context.beginPath();
    context.moveTo(cx - 40, 420);
    context.lineTo(cx + 40, 420);
    context.lineTo(cx + 56, feetY);
    context.lineTo(cx - 56, feetY);
    context.closePath();
    context.fill();
    context.fillStyle = '#a86fc0';
    context.fillRect(cx - 40, 420, 80, 10);
    circle(cx - 34, 452, 12, PALETTE.skin);
    circle(cx + 34, 452, 12, PALETTE.skin);
    context.strokeStyle = PALETTE.skin;
    context.lineWidth = 13;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(cx - 36, 428);
    context.lineTo(cx - 52, 478);
    context.moveTo(cx + 36, 428);
    context.lineTo(cx + 52, 478);
    context.stroke();
    circle(cx, 372, 26, PALETTE.skin);
    context.fillStyle = PALETTE.scarf;
    context.beginPath();
    context.arc(cx, 366, 30, Math.PI, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.moveTo(cx - 30, 366);
    context.quadraticCurveTo(cx - 44, 420, cx - 30, 452);
    context.lineTo(cx - 14, 452);
    context.quadraticCurveTo(cx - 24, 410, cx - 18, 372);
    context.closePath();
    context.fill();
    circle(cx - 9, 370, 2.5, '#222');
    circle(cx + 9, 370, 2.5, '#222');
    context.strokeStyle = '#7a3b2e';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(cx, 380, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    context.stroke();
  }

  function drawPakBudi(cx, feetY) {
    shadow(cx, feetY, 54);
    rect(cx - 36, 486, 72, 54, '#3a3230');
    context.fillStyle = PALETTE.batik;
    context.beginPath();
    context.moveTo(cx - 42, 404);
    context.lineTo(cx + 42, 404);
    context.lineTo(cx + 38, 492);
    context.lineTo(cx - 38, 492);
    context.closePath();
    context.fill();
    context.fillStyle = '#ffd94d';
    for (const [dx, dy] of [[-22, 428], [14, 446], [-8, 468], [24, 424], [0, 440]]) {
      circle(cx + dx, dy, 4, '#ffd94d');
    }
    context.strokeStyle = PALETTE.skin;
    context.lineWidth = 13;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(cx - 38, 416);
    context.lineTo(cx - 54, 468);
    context.moveTo(cx + 38, 416);
    context.lineTo(cx + 54, 468);
    context.stroke();
    circle(cx, 372, 26, PALETTE.skin);
    context.fillStyle = PALETTE.peci;
    context.beginPath();
    context.arc(cx, 356, 26, Math.PI, Math.PI * 2);
    context.fill();
    rect(cx - 26, 348, 52, 10, PALETTE.peci);
    circle(cx - 9, 372, 2.5, '#222');
    circle(cx + 9, 372, 2.5, '#222');
    context.strokeStyle = '#7a3b2e';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(cx - 22, 392);
    context.quadraticCurveTo(cx, 402, cx + 22, 392);
    context.stroke();
  }

  function drawKakekDayat(cx, feetY) {
    shadow(cx, feetY, 54);
    context.fillStyle = PALETTE.sarong;
    context.beginPath();
    context.moveTo(cx - 38, 470);
    context.lineTo(cx + 38, 470);
    context.lineTo(cx + 50, feetY);
    context.lineTo(cx - 50, feetY);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.shirtWhite;
    context.beginPath();
    context.moveTo(cx - 42, 404);
    context.lineTo(cx + 42, 404);
    context.lineTo(cx + 38, 476);
    context.lineTo(cx - 38, 476);
    context.closePath();
    context.fill();
    context.strokeStyle = PALETTE.skin;
    context.lineWidth = 13;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(cx - 38, 416);
    context.lineTo(cx - 54, 470);
    context.moveTo(cx + 38, 416);
    context.lineTo(cx + 30, 500);
    context.stroke();
    context.strokeStyle = PALETTE.woodDark;
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(cx + 34, 500);
    context.lineTo(cx + 44, feetY);
    context.stroke();
    circle(cx, 372, 26, PALETTE.skin);
    context.fillStyle = PALETTE.hairGrey;
    context.beginPath();
    context.arc(cx, 388, 20, 0, Math.PI);
    context.fill();
    ellipse(cx, 344, 46, 10, PALETTE.hatStraw);
    ellipse(cx, 338, 26, 12, PALETTE.hatStraw);
    circle(cx - 9, 372, 2.5, '#222');
    circle(cx + 9, 372, 2.5, '#222');
    context.strokeStyle = '#7a3b2e';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(cx, 380, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    context.stroke();
  }

  // ---- scenes ----

  function drawMarket(t) {
    skyAndSun(t);
    mountain(330, 400, 520, 210, PALETTE.mountainFar, true);
    mountain(760, 400, 620, 160, PALETTE.mountainNear, false);
    dirtGround();
    // Far stalls on the horizon.
    for (const [sx, color] of [[820, PALETTE.awningTeal], [1020, PALETTE.awningRed]]) {
      rect(sx, 330, 130, 14, color);
      rect(sx + 8, 344, 8, 40, PALETTE.woodDark);
      rect(sx + 114, 344, 8, 40, PALETTE.woodDark);
    }
    // Left stall with the striped awning.
    post(88, 210, 384);
    post(432, 210, 384);
    awning(60, 140, 400, 66, PALETTE.awningRed, PALETTE.awningCream);
    table(90, 380, 340);
    basket(300, 402, 130, '#8a5a2b');
    chiliPile(300, 386);
    // Right table with tomatoes.
    post(988, 300, 384);
    table(970, 380, 220);
    basket(1060, 400, 120, '#8a5a2b');
    fruitPile(1060, 384, '#d94f3d', 7);
    // Mango crate on the ground.
    rect(706, 428, 128, 58, PALETTE.woodLight);
    rect(706, 428, 128, 10, PALETTE.wood);
    rect(762, 428, 8, 58, PALETTE.wood);
    fruitPile(770, 420, '#f08c1e', 8);
    circle(742, 404, 5, '#4caf50');
    // Rice sack and the chicken.
    sack(505, 480, 100, 100, '#e8dcc0', 'BERAS');
    chicken(1070, 492);
    drawIbuSari(625, FIELD.groundY);
  }

  function drawFabric(t) {
    void t;
    const gradient = context.createLinearGradient(0, 0, 0, 540);
    gradient.addColorStop(0, '#f3e2c2');
    gradient.addColorStop(1, '#e0c193');
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, 540);
    rect(0, 0, FIELD.width, 26, PALETTE.woodDark);
    // Window with the morning outside.
    rect(880, 48, 260, 150, PALETTE.wood);
    const sky = context.createLinearGradient(0, 60, 0, 186);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(1, PALETTE.skyBottom);
    context.fillStyle = sky;
    context.fillRect(892, 60, 236, 126);
    mountain(1010, 186, 200, 80, PALETTE.mountainNear, false);
    circle(1090, 92, 18, PALETTE.sun);
    context.strokeStyle = PALETTE.wood;
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(1010, 60);
    context.lineTo(1010, 186);
    context.moveTo(892, 123);
    context.lineTo(1128, 123);
    context.stroke();
    // Cloth rod and hanging fabrics.
    rect(120, 128, 1040, 12, PALETTE.woodDark);
    const cloths = [
      { x: 150, w: 120, color: PALETTE.clothTeal, pattern: 'dots' },
      { x: 320, w: 120, color: PALETTE.clothPurple, pattern: 'stripes' },
      { x: 565, w: 140, color: PALETTE.clothGold, pattern: 'tenun' },
      { x: 760, w: 120, color: PALETTE.clothRed, pattern: 'dots' },
      { x: 920, w: 120, color: '#e8e0d0', pattern: 'stripes' },
    ];
    for (const cloth of cloths) {
      rect(cloth.x, 140, cloth.w, 230, cloth.color);
      context.strokeStyle = 'rgba(60, 30, 10, 0.35)';
      context.lineWidth = 2;
      context.strokeRect(cloth.x, 140, cloth.w, 230);
      if (cloth.pattern === 'dots') {
        for (let row = 0; row < 4; row += 1) {
          for (let col = 0; col < 3; col += 1) {
            circle(cloth.x + 24 + col * 36, 180 + row * 48, 7, 'rgba(255, 255, 255, 0.55)');
          }
        }
      } else if (cloth.pattern === 'stripes') {
        for (let index = 0; index < 4; index += 1) {
          rect(cloth.x, 170 + index * 52, cloth.w, 10, 'rgba(255, 255, 255, 0.5)');
        }
      } else {
        rect(cloth.x + 10, 150, cloth.w - 20, 16, PALETTE.clothRed);
        context.fillStyle = PALETTE.clothRed;
        context.beginPath();
        context.moveTo(cloth.x + cloth.w / 2, 190);
        context.lineTo(cloth.x + cloth.w / 2 + 26, 230);
        context.lineTo(cloth.x + cloth.w / 2, 270);
        context.lineTo(cloth.x + cloth.w / 2 - 26, 230);
        context.closePath();
        context.fill();
        rect(cloth.x + 10, 300, cloth.w - 20, 12, PALETTE.clothRed);
        rect(cloth.x + 10, 330, cloth.w - 20, 12, '#2e6f8e');
      }
    }
    // Floor, sarong basket and the loom.
    rect(0, 470, FIELD.width, 70, '#c89b6a');
    basket(245, 496, 130, '#8a5a2b');
    fruitPile(245, 480, '#7a4a9e', 6);
    rect(950, 350, 170, 12, PALETTE.woodDark);
    rect(950, 498, 170, 12, PALETTE.woodDark);
    rect(956, 350, 10, 160, PALETTE.wood);
    rect(1104, 350, 10, 160, PALETTE.wood);
    context.strokeStyle = '#f7e8c8';
    context.lineWidth = 2;
    for (let index = 0; index < 12; index += 1) {
      context.beginPath();
      context.moveTo(972 + index * 12, 362);
      context.lineTo(972 + index * 12, 498);
      context.stroke();
    }
    rect(966, 420, 148, 14, PALETTE.clothGold);
    drawPakBudi(435, FIELD.groundY);
  }

  function drawBeach(t) {
    skyAndSun(t);
    const sea = context.createLinearGradient(0, 200, 0, 390);
    sea.addColorStop(0, PALETTE.seaTop);
    sea.addColorStop(1, PALETTE.seaDeep);
    context.fillStyle = sea;
    context.fillRect(0, 200, FIELD.width, 190);
    for (let index = 0; index < 4; index += 1) {
      const wx = ((index * 340 + t * 14) % 1400) - 60;
      context.strokeStyle = PALETTE.foam;
      context.lineWidth = 4;
      context.beginPath();
      context.arc(wx, 300 + index * 22, 34, Math.PI, Math.PI * 2);
      context.stroke();
    }
    // Fishing boat on the sea.
    context.fillStyle = '#7a4a2b';
    context.beginPath();
    context.moveTo(960, 250);
    context.lineTo(1110, 250);
    context.lineTo(1080, 272);
    context.lineTo(990, 272);
    context.closePath();
    context.fill();
    context.fillStyle = '#fff3dd';
    context.beginPath();
    context.moveTo(1035, 246);
    context.lineTo(1035, 196);
    context.lineTo(1085, 246);
    context.closePath();
    context.fill();
    rect(1032, 196, 6, 54, PALETTE.woodDark);
    // Sand.
    context.fillStyle = PALETTE.sand;
    context.fillRect(0, 390, FIELD.width, 150);
    for (let index = 0; index < 40; index += 1) {
      const px = (index * 251) % FIELD.width;
      const py = 404 + ((index * 67) % 120);
      circle(px, py, 2.5, 'rgba(120, 85, 40, 0.25)');
    }
    // Palm tree.
    context.strokeStyle = '#7a4a2b';
    context.lineWidth = 16;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(145, 540);
    context.quadraticCurveTo(135, 380, 152, 240);
    context.stroke();
    context.strokeStyle = '#2e7d32';
    context.lineWidth = 10;
    for (let index = 0; index < 6; index += 1) {
      const angle = -Math.PI * (0.08 + index * 0.16);
      context.beginPath();
      context.moveTo(152, 240);
      context.quadraticCurveTo(152 + Math.cos(angle) * 70, 240 + Math.sin(angle) * 40 - 20, 152 + Math.cos(angle) * 110, 240 + Math.sin(angle) * 70 + 10);
      context.stroke();
    }
    circle(140, 250, 12, '#6d4c2f');
    circle(162, 258, 12, '#6d4c2f');
    // Coffee stall.
    post(588, 300, 436);
    post(852, 300, 436);
    awning(560, 290, 320, 58, PALETTE.awningTeal, PALETTE.awningCream);
    table(580, 430, 280);
    sack(650, 430, 130, 110, '#a9805a', 'KOPI');
    context.fillStyle = '#6d4c2f';
    circle(700, 428, 7, '#3e2723');
    circle(716, 436, 6, '#3e2723');
    circle(692, 440, 6, '#3e2723');
    // Coconut pile.
    circle(965, 505, 26, '#6d4c2f');
    circle(1015, 505, 26, '#6d4c2f');
    circle(990, 468, 26, '#7a5a3a');
    context.strokeStyle = '#2e7d32';
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(990, 446);
    context.lineTo(1002, 428);
    context.stroke();
    drawKakekDayat(425, FIELD.groundY);
  }

  // ---- item icons (inventory, list, win screen) ----

  function drawItemIcon(id, x, y, s) {
    const u = s / 40;
    context.save();
    context.translate(x, y);
    context.scale(u, u);
    if (id === 'chili') {
      context.strokeStyle = '#c0392b';
      context.lineWidth = 7;
      context.lineCap = 'round';
      context.beginPath();
      context.moveTo(6, 20);
      context.quadraticCurveTo(20, 32, 34, 18);
      context.stroke();
      context.beginPath();
      context.moveTo(10, 28);
      context.quadraticCurveTo(22, 36, 34, 28);
      context.stroke();
      context.strokeStyle = '#2e7d32';
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(34, 18);
      context.lineTo(38, 12);
      context.stroke();
    } else if (id === 'mango') {
      ellipse(20, 24, 13, 11, '#f08c1e');
      context.fillStyle = '#4caf50';
      context.beginPath();
      context.ellipse(30, 12, 8, 4, -0.6, 0, Math.PI * 2);
      context.fill();
    } else if (id === 'tenun') {
      rect(6, 8, 28, 24, PALETTE.clothGold);
      rect(6, 14, 28, 4, PALETTE.clothRed);
      context.fillStyle = PALETTE.clothRed;
      context.beginPath();
      context.moveTo(20, 20);
      context.lineTo(26, 26);
      context.lineTo(20, 32);
      context.lineTo(14, 26);
      context.closePath();
      context.fill();
    } else if (id === 'coffee') {
      context.fillStyle = '#6d4c2f';
      context.beginPath();
      context.moveTo(10, 16);
      context.lineTo(30, 16);
      context.lineTo(27, 34);
      context.lineTo(13, 34);
      context.closePath();
      context.fill();
      context.strokeStyle = '#6d4c2f';
      context.lineWidth = 3;
      context.beginPath();
      context.arc(31, 24, 6, -Math.PI / 2, Math.PI / 2);
      context.stroke();
      context.strokeStyle = 'rgba(120, 120, 120, 0.8)';
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(16, 12);
      context.quadraticCurveTo(14, 8, 16, 4);
      context.moveTo(24, 12);
      context.quadraticCurveTo(26, 8, 24, 4);
      context.stroke();
    } else if (id === 'coconut') {
      circle(20, 24, 13, '#6d4c2f');
      context.fillStyle = '#2e7d32';
      context.beginPath();
      context.ellipse(20, 12, 8, 4, 0, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = '#e75480';
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(24, 12);
      context.lineTo(30, 2);
      context.stroke();
    }
    context.restore();
  }

  // ---- hotspots, HUD, dialogue, inventory ----

  function drawHotspot(hotspot, hover, t) {
    if (hotspot.kind === 'nav') {
      const cx = hotspot.x + hotspot.w / 2;
      const cy = hotspot.y + hotspot.h / 2;
      const pulse = hover ? 1 : 0.85 + 0.15 * Math.sin(t * 3);
      circle(cx, cy, 34 * pulse + 4, hover ? 'rgba(232, 169, 61, 0.95)' : 'rgba(43, 29, 22, 0.75)');
      context.strokeStyle = PALETTE.gold;
      context.lineWidth = 3;
      context.beginPath();
      context.arc(cx, cy, 34 * pulse + 4, 0, Math.PI * 2);
      context.stroke();
      context.fillStyle = '#fff8ea';
      context.beginPath();
      if (hotspot.dir === 1) {
        context.moveTo(cx - 8, cy - 14);
        context.lineTo(cx + 12, cy);
        context.lineTo(cx - 8, cy + 14);
      } else {
        context.moveTo(cx + 8, cy - 14);
        context.lineTo(cx - 12, cy);
        context.lineTo(cx + 8, cy + 14);
      }
      context.closePath();
      context.fill();
      return;
    }
    const cx = hotspot.x + hotspot.w / 2;
    const cy = hotspot.y + hotspot.h / 2;
    const rx = hotspot.w / 2 + 8;
    const ry = hotspot.h / 2 + 8;
    const pulse = 0.55 + 0.35 * Math.sin(t * 3 + cx);
    context.save();
    context.strokeStyle = hover ? PALETTE.hotspotHover : PALETTE.hotspot;
    context.globalAlpha = hover ? 1 : pulse;
    context.lineWidth = hover ? 4 : 3;
    context.setLineDash([10, 7]);
    context.beginPath();
    context.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    context.stroke();
    context.restore();
    if (hover) {
      context.fillStyle = 'rgba(232, 169, 61, 0.14)';
      context.beginPath();
      context.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      context.fill();
      const label = hotspot.label;
      context.font = `bold 16px ${FONT}`;
      const lw = context.measureText(label).width + 24;
      const lx = Math.min(Math.max(cx - lw / 2, 8), FIELD.width - lw - 8);
      const ly = hotspot.y - 34;
      rr(context, lx, ly, lw, 28, 8);
      context.fillStyle = PALETTE.panel;
      context.fill();
      text(label, lx + lw / 2, ly + 20, 16, '#fff8ea', 'center', 'bold');
    }
    const sparkle = 0.5 + 0.5 * Math.sin(t * 4 + cy);
    context.fillStyle = `rgba(255, 217, 77, ${0.5 + 0.5 * sparkle})`;
    const sx = hotspot.x + hotspot.w - 6;
    const sy = hotspot.y + 4;
    context.beginPath();
    context.moveTo(sx, sy - 7);
    context.lineTo(sx + 2.5, sy - 2.5);
    context.lineTo(sx + 7, sy);
    context.lineTo(sx + 2.5, sy + 2.5);
    context.lineTo(sx, sy + 7);
    context.lineTo(sx - 2.5, sy + 2.5);
    context.lineTo(sx - 7, sy);
    context.lineTo(sx - 2.5, sy - 2.5);
    context.closePath();
    context.fill();
  }

  function drawListPanel(state) {
    rr(context, 16, 16, 264, 196, 12);
    context.fillStyle = PALETTE.parchment;
    context.fill();
    context.strokeStyle = PALETTE.parchmentEdge;
    context.lineWidth = 2;
    context.stroke();
    text(LIST_TITLE, 30, 44, 19, PALETTE.textDark, 'left', 'bold');
    text(LIST_SUBTITLE, 30, 62, 12, '#7a5a3a', 'left');
    for (let index = 0; index < ITEMS.length; index += 1) {
      const item = ITEMS[index];
      const y = 84 + index * 24;
      const found = state.collected.includes(item.id);
      circle(42, y, 9, found ? PALETTE.check : '#fff');
      context.strokeStyle = found ? PALETTE.check : '#b98d4f';
      context.lineWidth = 2;
      context.beginPath();
      context.arc(42, y, 9, 0, Math.PI * 2);
      context.stroke();
      if (found) {
        context.strokeStyle = '#fff';
        context.lineWidth = 2.5;
        context.beginPath();
        context.moveTo(37, y);
        context.lineTo(41, y + 4);
        context.lineTo(48, y - 4);
        context.stroke();
      }
      text(item.name, 58, y + 5, 15, found ? '#7a5a3a' : PALETTE.textDark, 'left');
    }
  }

  function drawTopBar(state) {
    drawListPanel(state);
    rr(context, 520, 16, 240, 40, 20);
    context.fillStyle = PALETTE.panel;
    context.fill();
    const scene = SCENES[state.scene];
    text(`${scene.name} · ${state.scene + 1}/3`, 640, 42, 17, '#fff8ea', 'center', 'bold');
    rr(context, 1050, 16, 214, 40, 20);
    context.fillStyle = PALETTE.panel;
    context.fill();
    text(`Waktu ${formatTime(state.time)}`, 1157, 42, 17, '#fff8ea', 'center', 'bold');
  }

  function drawDialogue(state) {
    rr(context, DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h, 12);
    context.fillStyle = PALETTE.panel;
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.stroke();
    text(state.dialogue.speaker, DIALOGUE.x + 20, DIALOGUE.y + 26, 16, PALETTE.gold, 'left', 'bold');
    const lines = wrapLines(state.dialogue.text, DIALOGUE.w - 40, 20);
    for (let index = 0; index < Math.min(lines.length, 2); index += 1) {
      text(lines[index], DIALOGUE.x + 20, DIALOGUE.y + 54 + index * 24, 20, PALETTE.text, 'left');
    }
  }

  function drawInventory(state) {
    rect(0, INVENTORY.y, FIELD.width, INVENTORY.h, PALETTE.woodDark);
    rect(0, INVENTORY.y, FIELD.width, 3, PALETTE.panelEdge);
    text('Keranjang', 24, INVENTORY.y + 42, 18, '#fff8ea', 'left', 'bold');
    text(`${state.collected.length} / ${ITEMS.length} barang`, 1160, INVENTORY.y + 42, 16, PALETTE.muted, 'right');
    const startX = FIELD.width / 2 - (ITEMS.length * INVENTORY.slot) / 2;
    for (let index = 0; index < ITEMS.length; index += 1) {
      const item = ITEMS[index];
      const x = startX + index * INVENTORY.slot;
      const y = INVENTORY.y + 8;
      rr(context, x, y, 46, 52, 8);
      context.fillStyle = '#f7e8c8';
      context.fill();
      context.strokeStyle = state.collected.includes(item.id) ? PALETTE.gold : '#b98d4f';
      context.lineWidth = state.collected.includes(item.id) ? 3 : 1.5;
      context.stroke();
      context.save();
      context.globalAlpha = state.collected.includes(item.id) ? 1 : 0.35;
      drawItemIcon(item.id, x + 3, y + 6, 40);
      context.restore();
    }
  }

  function drawSparkles(state) {
    for (const spark of state.sparkles) {
      const alpha = Math.max(0, spark.life / spark.max);
      context.fillStyle = spark.color;
      context.globalAlpha = alpha;
      const s = spark.size;
      context.beginPath();
      context.moveTo(spark.x, spark.y - s);
      context.lineTo(spark.x + s * 0.3, spark.y - s * 0.3);
      context.lineTo(spark.x + s, spark.y);
      context.lineTo(spark.x + s * 0.3, spark.y + s * 0.3);
      context.lineTo(spark.x, spark.y + s);
      context.lineTo(spark.x - s * 0.3, spark.y + s * 0.3);
      context.lineTo(spark.x - s, spark.y);
      context.lineTo(spark.x - s * 0.3, spark.y - s * 0.3);
      context.closePath();
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function drawTitleOverlay(t) {
    context.fillStyle = 'rgba(20, 10, 5, 0.55)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    rr(context, 290, 130, 700, 440, 18);
    context.fillStyle = PALETTE.parchment;
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 3;
    context.stroke();
    text('PASAR PAGI LOMBOK', 640, 210, 46, PALETTE.textDark, 'center', 'bold');
    text('Petualangan cari barang di pasar tradisional', 640, 248, 20, '#7a5a3a', 'center');
    const story = 'Ibu Ratna menyiapkan selamatan keluarga sore ini. Bantu dia menemukan lima barang di daftar belanja — jelajahi pasar sayur, kios kain, dan warung kopi di pantai. Klik barangnya kalau ketemu!';
    const lines = wrapLines(story, 600, 19);
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], 640, 292 + index * 26, 19, PALETTE.textDark, 'center');
    }
    for (let index = 0; index < ITEMS.length; index += 1) {
      const x = 640 - 110 + index * 44;
      drawItemIcon(ITEMS[index].id, x, 400, 40);
    }
    const pulse = 0.7 + 0.3 * Math.sin(t * 4);
    context.globalAlpha = pulse;
    text('Klik di mana saja untuk mulai', 640, 500, 22, '#b3541e', 'center', 'bold');
    context.globalAlpha = 1;
    text('Keyboard: ← → pindah adegan · Esc kembali ke judul', 640, 536, 14, '#7a5a3a', 'center');
  }

  function drawWinOverlay(state, best) {
    context.fillStyle = 'rgba(20, 10, 5, 0.55)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    rr(context, 290, 110, 700, 470, 18);
    context.fillStyle = PALETTE.parchment;
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 3;
    context.stroke();
    text('SELAMATAN SIAP!', 640, 180, 46, PALETTE.textDark, 'center', 'bold');
    text('Semua 5 barang ketemu — terima kasih, Nak!', 640, 222, 20, '#7a5a3a', 'center');
    for (let index = 0; index < ITEMS.length; index += 1) {
      const x = 640 - 110 + index * 44;
      drawItemIcon(ITEMS[index].id, x, 250, 40);
    }
    text(`Waktu: ${formatTime(state.winTime)}`, 640, 360, 24, PALETTE.textDark, 'center', 'bold');
    if (best !== null) text(`Tercepat: ${formatTime(best)}`, 640, 394, 18, '#7a5a3a', 'center');
    rr(context, WIN_BUTTON.x, WIN_BUTTON.y, WIN_BUTTON.w, WIN_BUTTON.h, 12);
    context.fillStyle = PALETTE.gold;
    context.fill();
    text('Main Lagi', 640, WIN_BUTTON.y + 39, 24, '#3a2a1a', 'center', 'bold');
  }

  /** Paint one frame: the scene, the hotspots, the HUD, the dialogue and the inventory. */
  function draw(state, t, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    if (state.scene === 0) drawMarket(t);
    else if (state.scene === 1) drawFabric(t);
    else drawBeach(t);
    if (state.screen !== SCREEN_TITLE) {
      for (const hotspot of SCENES[state.scene].hotspots) {
        if (hotspot.kind === 'item' && state.collected.includes(hotspot.id)) continue;
        drawHotspot(hotspot, state.hover === hotspot.id, t);
      }
    }
    drawSparkles(state);
    if (state.screen !== SCREEN_TITLE) {
      drawTopBar(state);
      drawDialogue(state);
      drawInventory(state);
    }
    if (state.screen === SCREEN_TITLE) drawTitleOverlay(t);
    else if (state.screen === SCREEN_WIN) drawWinOverlay(state, best);
  }

  // The field is letterboxed inside the canvas, so a pointer's logical position needs
  // the same scale and centring the renderer uses — not a plain stretch of the rect.
  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const offsetX = (rect.width - FIELD.width * scale) / 2;
    const offsetY = (rect.height - FIELD.height * scale) / 2;
    return {
      x: (clientX - rect.left - offsetX) / scale,
      y: (clientY - rect.top - offsetY) / scale,
    };
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toLogical };
}

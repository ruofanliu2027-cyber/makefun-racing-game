// Everything drawn, in one place: the neon circuit, the cars, the HUD and
// the screens over the race. The renderer only reads the world; the button
// rectangles it lays out are exported so main.js can hit-test mouse clicks.

import { CAR, KMH, PALETTE, RACE_LAPS, VIEW } from './config.js';
import { SCREEN } from './world.js';
import { pointAt } from './track.js';

/** Clickable buttons by screen, refreshed on every draw of that screen. */
export const uiButtons = {};

export function formatTime(seconds) {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds)) return '--:--.-';
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  return `${m}:${s < 10 ? '0' : ''}${s.toFixed(1)}`;
}

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTrack(ctx, track) {
  const pts = track.points;
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
  };
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // Neon under-glow, then a pale edge, a red kerb ring and the asphalt.
  ctx.strokeStyle = 'rgba(25, 211, 255, 0.20)';
  ctx.lineWidth = track.halfWidth * 2 + 26;
  trace(); ctx.stroke();
  ctx.strokeStyle = PALETTE.roadEdge;
  ctx.lineWidth = track.halfWidth * 2 + 10;
  trace(); ctx.stroke();
  ctx.strokeStyle = PALETTE.kerbA;
  ctx.lineWidth = track.halfWidth * 2 + 5;
  trace(); ctx.stroke();
  ctx.strokeStyle = PALETTE.road;
  ctx.lineWidth = track.halfWidth * 2;
  trace(); ctx.stroke();
  // Centre dashes.
  ctx.strokeStyle = PALETTE.centreDash;
  ctx.globalAlpha = 0.4;
  ctx.lineWidth = 3;
  ctx.setLineDash([24, 36]);
  trace(); ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  // Start/finish: a chequered strip across the road at s = 0.
  const start = pointAt(track, 0);
  ctx.save();
  ctx.translate(start.x, start.y);
  ctx.rotate(start.angle);
  const rows = 2;
  const cols = 8;
  const cellW = (track.halfWidth * 2) / cols;
  const cellH = 7;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#f5f7ff' : '#11131f';
      ctx.fillRect(-track.halfWidth + c * cellW, -cellH + r * cellH, cellW, cellH);
    }
  }
  ctx.restore();
}

function drawCoin(ctx, coin, time) {
  const pulse = 1 + Math.sin(time * 4 + coin.s) * 0.12;
  ctx.save();
  ctx.translate(coin.x, coin.y);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = PALETTE.coin;
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9930a';
  ctx.font = 'bold 9px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$', 0, 0.5);
  ctx.restore();
}

function drawCar(ctx, car, body, trim, isPlayer) {
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle);
  const L = CAR.length;
  const W = CAR.width;
  if (isPlayer) {
    ctx.shadowColor = PALETTE.player;
    ctx.shadowBlur = 16;
  }
  // Wheels.
  ctx.fillStyle = '#0b0d16';
  const ww = 7;
  const wh = 4.6;
  ctx.fillRect(L * 0.22, -W / 2 - 2, ww, wh);
  ctx.fillRect(L * 0.22, W / 2 - wh + 2, ww, wh);
  ctx.fillRect(-L * 0.32, -W / 2 - 2, ww, wh);
  ctx.fillRect(-L * 0.32, W / 2 - wh + 2, ww, wh);
  // Body: a tapered nose, wide tail.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(L / 2, 0);
  ctx.lineTo(L * 0.18, -W / 2);
  ctx.lineTo(-L / 2, -W / 2);
  ctx.lineTo(-L / 2, W / 2);
  ctx.lineTo(L * 0.18, W / 2);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  // Racing stripe and canopy.
  ctx.fillStyle = trim;
  ctx.fillRect(-L * 0.1, -2.4, L * 0.42, 4.8);
  roundedRect(ctx, -L * 0.22, -W * 0.3, L * 0.3, W * 0.6, 4);
  ctx.fillStyle = '#bfeaff';
  ctx.fill();
  // Spoiler and headlights.
  ctx.fillStyle = trim;
  ctx.fillRect(-L / 2 - 2, -W / 2, 4, W);
  ctx.fillStyle = '#fff7c0';
  ctx.beginPath();
  ctx.arc(L / 2 - 2, -W * 0.28, 2.2, 0, Math.PI * 2);
  ctx.arc(L / 2 - 2, W * 0.28, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  roundedRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(143, 216, 255, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function label(ctx, text, x, y, size, color, align = 'left', bold = true) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui, 'Segoe UI', sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
}

function drawHud(ctx, world) {
  const p = world.player;
  // Top-left: race standing.
  panel(ctx, 14, 14, 168, 84);
  label(ctx, `LAP ${Math.min(p.lap, RACE_LAPS)}/${RACE_LAPS}`, 28, 46, 24, PALETTE.text);
  label(ctx, `POS ${world.position}/4`, 28, 76, 19, PALETTE.accent);
  label(ctx, `TIME ${formatTime(world.raceTime)}`, 28, 94, 12.5, PALETTE.dim, 'left', false);
  // Top-right: score.
  panel(ctx, VIEW.width - 196, 14, 182, 84);
  label(ctx, 'SCORE', VIEW.width - 28, 38, 11, PALETTE.dim, 'right', false);
  label(ctx, `${Math.floor(world.score)}`, VIEW.width - 28, 66, 24, PALETTE.text, 'right');
  label(ctx, `COINS ${world.coinsCollected}   BEST ${formatTime(p.bestLap)}`, VIEW.width - 28, 90, 12, PALETTE.dim, 'right', false);
  // Bottom-left: damage.
  panel(ctx, 14, VIEW.height - 64, 210, 50);
  label(ctx, 'DAMAGE', 28, VIEW.height - 42, 11, PALETTE.dim, 'left', false);
  const dw = 182 * (1 - world.damage / 100);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(28, VIEW.height - 36, 182, 10);
  ctx.fillStyle = world.damage > 66 ? PALETTE.danger : world.damage > 33 ? '#ffb02e' : '#3bd97f';
  ctx.fillRect(28, VIEW.height - 36, dw, 10);
  // Bottom-right: the speedometer.
  panel(ctx, VIEW.width - 196, VIEW.height - 92, 182, 78);
  const kmh = Math.round(Math.abs(p.speed) * KMH);
  label(ctx, `${kmh}`, VIEW.width - 84, VIEW.height - 30, 40, PALETTE.text, 'right');
  label(ctx, 'KM/H', VIEW.width - 28, VIEW.height - 30, 13, PALETTE.dim, 'right', false);
  const ratio = Math.min(1, Math.abs(p.speed) / CAR.maxSpeed);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(VIEW.width - 182, VIEW.height - 22, 154, 6);
  ctx.fillStyle = PALETTE.accent;
  ctx.fillRect(VIEW.width - 182, VIEW.height - 22, 154 * ratio, 6);
  if (p.offroad && world.screen === SCREEN.RACE) {
    label(ctx, 'OFF TRACK', VIEW.width / 2, 44, 17, PALETTE.danger, 'center');
  }
}

function button(ctx, screen, id, x, y, w, h, text, mouse) {
  const hover = mouse && mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  ctx.fillStyle = hover ? '#25b6e8' : '#1283ad';
  roundedRect(ctx, x, y, w, h, 9);
  ctx.fill();
  label(ctx, text, x + w / 2, y + h / 2 + 6, 17, '#eaf6ff', 'center');
  uiButtons[screen] = uiButtons[screen] || {};
  uiButtons[screen][id] = { x, y, w, h };
}

function centrePanel(ctx, w, h) {
  const x = (VIEW.width - w) / 2;
  const y = (VIEW.height - h) / 2;
  panel(ctx, x, y, w, h);
  return { x, y, w, h };
}

function drawTitle(ctx, world, mouse) {
  const { x, y, w } = centrePanel(ctx, 520, 356);
  label(ctx, 'NEON RUSH', VIEW.width / 2, y + 78, 52, PALETTE.accent, 'center');
  label(ctx, 'G P', VIEW.width / 2, y + 118, 30, PALETTE.kerbA, 'center');
  label(ctx, 'Three laps of the midnight circuit. Beat three rivals,', VIEW.width / 2, y + 158, 15.5, PALETTE.text, 'center', false);
  label(ctx, 'mind the paintwork, and grab the coins on the line.', VIEW.width / 2, y + 180, 15.5, PALETTE.text, 'center', false);
  label(ctx, 'DRIVE  Arrow keys or WASD        BRAKE / REVERSE  Down or S', VIEW.width / 2, y + 222, 13.5, PALETTE.dim, 'center', false);
  label(ctx, 'PAUSE  P        MUTE  M        Restart any time with Enter', VIEW.width / 2, y + 244, 13.5, PALETTE.dim, 'center', false);
  button(ctx, SCREEN.TITLE, 'start', VIEW.width / 2 - 90, y + 268, 180, 46, 'START RACE', mouse);
  void x; void w;
}

function drawCountdown(ctx, world) {
  const count = Math.ceil(world.countdown - 0.4);
  const text = world.countdown <= 0.4 ? 'GO!' : `${count}`;
  ctx.save();
  ctx.globalAlpha = 0.92;
  label(ctx, text, VIEW.width / 2, VIEW.height / 2 - 60, 92, world.countdown <= 0.4 ? '#3bd97f' : PALETTE.text, 'center');
  ctx.restore();
}

function drawResults(ctx, world, mouse, wrecked) {
  const { y } = centrePanel(ctx, 480, 372);
  const p = world.player;
  if (wrecked) {
    label(ctx, 'WRECKED', VIEW.width / 2, y + 70, 44, PALETTE.danger, 'center');
    label(ctx, 'The car is done. The circuit is not sorry.', VIEW.width / 2, y + 104, 15, PALETTE.text, 'center', false);
  } else {
    label(ctx, `FINISH - P${world.position}`, VIEW.width / 2, y + 70, 42, PALETTE.accent, 'center');
    label(ctx, 'You crossed the line. The crowd goes mild.', VIEW.width / 2, y + 104, 15, PALETTE.text, 'center', false);
  }
  const rows = [
    ['TOTAL TIME', wrecked ? '--:--.-' : formatTime(p.finishTime)],
    ['BEST LAP', formatTime(p.bestLap)],
    ['COINS', `${world.coinsCollected}`],
    ['DAMAGE', `${Math.round(world.damage)}%`],
    ['SCORE', `${Math.floor(world.score)}`],
  ];
  rows.forEach(([k, v], i) => {
    const ry = y + 142 + i * 25;
    label(ctx, k, VIEW.width / 2 - 130, ry, 14, PALETTE.dim, 'left', false);
    label(ctx, v, VIEW.width / 2 + 130, ry, 15, PALETTE.text, 'right');
  });
  button(ctx, world.screen, 'restart', VIEW.width / 2 - 90, y + 300, 180, 46, 'RACE AGAIN', mouse);
}

export function render(ctx, world, mouse) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  // Ground: two-tone mow stripes under everything.
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.grassDark;
  const cell = 60;
  for (let gy = 0; gy < VIEW.height / cell; gy += 1) {
    for (let gx = 0; gx < VIEW.width / cell; gx += 1) {
      if ((gx + gy) % 2 === 0) ctx.fillRect(gx * cell, gy * cell, cell, cell);
    }
  }
  ctx.fillStyle = PALETTE.sky;
  ctx.fillRect(0, 0, VIEW.width, 6);
  ctx.fillRect(0, VIEW.height - 6, VIEW.width, 6);

  ctx.save();
  if (world.shake > 0) {
    const s = world.shake * 5;
    ctx.translate((Math.sin(world.time * 91) * s), (Math.cos(world.time * 83) * s));
  }
  drawTrack(ctx, world.track);
  for (const coin of world.coinSpots) if (!coin.taken) drawCoin(ctx, coin, world.time);
  if (world.screen === SCREEN.RACE) {
    const speedRatio = Math.abs(world.player.speed) / CAR.maxSpeed;
    if (speedRatio > 0.55) {
      const p = world.player;
      const backX = -Math.cos(p.angle);
      const backY = -Math.sin(p.angle);
      const perpX = -Math.sin(p.angle);
      const perpY = Math.cos(p.angle);
      ctx.save();
      ctx.strokeStyle = PALETTE.centreDash;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 5; i += 1) {
        const lateral = (i - 2) * 7 + Math.sin(world.time * 17 + i * 2.39) * 2.4;
        const dist = 24 + i * 5 + Math.sin(world.time * 23 + i * 1.7 + 0) * 3;
        const len = 12 + speedRatio * 14 + Math.cos(world.time * 19 + i) * 3;
        const x1 = p.x + backX * dist + perpX * lateral;
        const y1 = p.y + backY * dist + perpY * lateral;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 + backX * len, y1 + backY * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  for (const rival of world.rivals) drawCar(ctx, rival, PALETTE.rivals[world.rivals.indexOf(rival)], PALETTE.rivalTrim, false);
  drawCar(ctx, world.player, PALETTE.player, PALETTE.playerTrim, true);
  ctx.restore();

  if (world.screen !== SCREEN.TITLE) drawHud(ctx, world);
  if (world.screen === SCREEN.TITLE) drawTitle(ctx, world, mouse);
  if (world.screen === SCREEN.COUNTDOWN) drawCountdown(ctx, world);
  if (world.screen === SCREEN.PAUSED) {
    const { y } = centrePanel(ctx, 300, 130);
    label(ctx, 'PAUSED', VIEW.width / 2, y + 78, 34, PALETTE.text, 'center');
  }
  if (world.screen === SCREEN.FINISHED) drawResults(ctx, world, mouse, false);
  if (world.screen === SCREEN.WRECKED) drawResults(ctx, world, mouse, true);
}

// Neon Rush GP shell: owns the canvas, the clock and the wiring between the
// input, the world, the renderer and the sound bank. The world is stepped at
// a fixed 120 Hz so the car handles the same on every display.

import { VIEW } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { World, SCREEN, EV } from './world.js';
import { render, uiButtons } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '1') || 1;
const shotName = params.get('shot');

const world = new World(seed);
const input = new Input(canvas);
const sound = new SoundBank();
if (shotName) stageShot(shotName, world, seed);

const STEP = 1 / 120;
let accumulator = 0;
let lastStamp = performance.now();
let pausedFrom = null;

function startRace() {
  sound.unlock();
  world.startRace();
}

function restart() {
  sound.unlock();
  world.reset(seed);
  world.startRace();
}

function handleActions() {
  for (const click of input.clicks) {
    sound.unlock();
    const buttons = uiButtons[world.screen] || {};
    for (const [id, rect] of Object.entries(buttons)) {
      if (click.x >= rect.x && click.x <= rect.x + rect.w && click.y >= rect.y && click.y <= rect.y + rect.h) {
        if (id === 'start') startRace();
        if (id === 'restart') restart();
      }
    }
  }
  if (input.wasPressed('Enter')) {
    if (world.screen === SCREEN.TITLE) startRace();
    else if (world.screen === SCREEN.FINISHED || world.screen === SCREEN.WRECKED) restart();
  }
  if (input.wasPressed('KeyM')) sound.toggleMute();
  if (input.wasPressed('KeyP') || input.wasPressed('Escape')) {
    if (world.screen === SCREEN.RACE) {
      pausedFrom = SCREEN.RACE;
      world.screen = SCREEN.PAUSED;
    } else if (world.screen === SCREEN.PAUSED) {
      world.screen = pausedFrom ?? SCREEN.RACE;
      pausedFrom = null;
    }
  }
}

function playEvents(events) {
  if (events & EV.COIN) sound.coin();
  if (events & EV.CRASH) sound.crash();
  if (events & EV.LAP) sound.lap();
  if (events & EV.COUNT) sound.countdown(false);
  if (events & EV.GO) sound.countdown(true);
  if (events & EV.FINISH) sound.lap();
  if (events & EV.WRECK) sound.crash();
}

function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - lastStamp) / 1000;
  lastStamp = now;
  if (dt > 0.1) dt = 0.1;

  handleActions();

  if (shotName) {
    // A staged frame: keep the coin shimmer alive, freeze the race.
    world.time += dt;
  } else if (world.screen !== SCREEN.PAUSED) {
    accumulator += dt;
    const drive = input.drive();
    const touch = input.touchDrive();
    const cmd = touch ?? drive;
    while (accumulator >= STEP) {
      playEvents(world.step(STEP, cmd));
      accumulator -= STEP;
    }
  }

  const ratio = Math.min(1, Math.abs(world.player.speed) / 335);
  sound.engine(ratio, world.screen === SCREEN.RACE || world.screen === SCREEN.COUNTDOWN);
  render(ctx, world, input.mouse);
  input.endFrame();
}
requestAnimationFrame(frame);

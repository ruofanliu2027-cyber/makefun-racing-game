// Staged scenes for ?shot=start|play|end&seed=N. Each one resets the world
// and then places the cars and the numbers by hand, so the frame is a real
// mid-race moment (the same state the renderer draws in play) and the same
// seed always stages the same frame. The screenshots in screenshots/ are
// renders of exactly these scenes.

import { RACE_LAPS } from './config.js';
import { SCREEN } from './world.js';
import { pointAt } from './track.js';

function placeOnTrack(world, car, s, side) {
  const c = pointAt(world.track, s);
  car.s = s;
  car.x = c.x - Math.sin(c.angle) * side;
  car.y = c.y + Math.cos(c.angle) * side;
  car.angle = c.angle;
}

function stagePlay(world) {
  const total = world.track.total;
  const p = world.player;
  p.raceDist = total * 1.45;
  p.lap = 2;
  p.lapStart = 61.2;
  p.bestLap = 58.7;
  world.raceTime = 92.4;
  world.score = 5320;
  world.coinsCollected = 7;
  world.damage = 23;
  placeOnTrack(world, p, total * 0.45, -8);
  p.speed = 258;
  const rivalDist = [total * 1.55, total * 1.36, total * 1.18];
  world.rivals.forEach((r, i) => {
    r.raceDist = rivalDist[i];
    placeOnTrack(world, r, rivalDist[i], r.side);
    r.speed = r.baseSpeed;
  });
  world.coinSpots.forEach((c, i) => { c.taken = i % 3 === 0; });
  world.screen = SCREEN.RACE;
}

function stageEnd(world) {
  const total = world.track.total;
  const p = world.player;
  p.raceDist = total * RACE_LAPS;
  p.lap = RACE_LAPS + 1;
  p.finished = true;
  p.finishTime = 186.3;
  p.bestLap = 59.8;
  p.lapTimes = [62.4, 59.8, 64.1];
  world.raceTime = 186.3;
  world.score = 12480;
  world.coinsCollected = 19;
  world.damage = 41;
  placeOnTrack(world, p, total - 60, 6);
  p.speed = 0;
  const rivalDist = [total * 3 + 320, total * 2.82, total * 2.61];
  world.rivals.forEach((r, i) => {
    r.raceDist = rivalDist[i];
    r.finished = rivalDist[i] >= total * RACE_LAPS;
    placeOnTrack(world, r, rivalDist[i], r.side);
    r.speed = 0;
  });
  world.screen = SCREEN.FINISHED;
}

/** Put `world` into the named scene; unknown names stage the title. */
export function stageShot(name, world, seed) {
  world.reset(seed);
  if (name === 'play') stagePlay(world);
  else if (name === 'end') stageEnd(world);
  else world.screen = SCREEN.TITLE;
  return world.screen;
}

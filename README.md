[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/ruofanliu2027-cyber/makefun-racing-game/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/ruofanliu2027-cyber/makefun-racing-game/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

# Neon Rush GP

An original top-down circuit racer in HTML5 canvas, built for make.fun's
[Make the best racing game](https://make.fun/bounty/best-racing-game-20261202-2000)
bounty ($100 in USDC).

Three laps of a neon midnight circuit against three rival cars. The track is
one fixed, recognisable loop with a chequered start/finish line that starts
and ends every lap; the HUD carries a lap counter, your position, race and
lap times, a damage meter and a big speedometer. Coins sit on the racing
line for score, grass is slow and scrapes, and trading paint with a rival
costs you speed and bodywork - wreck the car and the race is over.

## How to play

- **Drive:** Arrow keys or WASD (Down / S brakes, then reverses)
- **Pause:** P or Esc · **Mute:** M · **Start / restart:** Enter or the on-screen button
- Mouse works too: click the buttons, and holding the left or right half of
  the track steers while you hold it.

Open `game/index.html` in a desktop browser, or run `node serve.ts` and
visit http://localhost:8080. It plays fully offline - every sound (engine
hum, countdown, coins, crashes) is synthesised with WebAudio in code.

Staged scenes for screenshots: `game/index.html?shot=start|play|end&seed=1`.

## Hand-in

`node main.ts` copies `game/` and `screenshots/` to the output directory
(`MAKEFUN_OUTPUT_DIR`, or `/output`) and writes `dossier.json` with the
vendored make.fun library under the scorer's caps.

Licensed under the MIT License.

// Keyboard and mouse state for the game loop. The loop polls `keys` and the
// one-shot `pressed` set each frame; menus are buttons the renderer lays out
// and main.js hit-tests against `clicks`.

const GAME_KEYS = new Set([
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'KeyP', 'KeyM', 'Enter', 'Escape',
]);

export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.pressed = new Set();
    this.clicks = [];
    this.mouse = { x: 0, y: 0, down: false };

    window.addEventListener('keydown', (ev) => {
      if (GAME_KEYS.has(ev.code)) ev.preventDefault();
      if (!ev.repeat) this.pressed.add(ev.code);
      this.keys.add(ev.code);
    });
    window.addEventListener('keyup', (ev) => {
      this.keys.delete(ev.code);
    });
    window.addEventListener('blur', () => {
      this.keys.clear();
    });

    const toGame = (ev) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (ev.clientX - rect.left) * (canvas.width / rect.width),
        y: (ev.clientY - rect.top) * (canvas.height / rect.height),
      };
    };
    canvas.addEventListener('mousemove', (ev) => {
      const p = toGame(ev);
      this.mouse.x = p.x;
      this.mouse.y = p.y;
    });
    canvas.addEventListener('mousedown', (ev) => {
      const p = toGame(ev);
      this.mouse.down = true;
      this.clicks.push(p);
    });
    window.addEventListener('mouseup', () => {
      this.mouse.down = false;
    });
  }

  /** Steering and pedals as one drive command: steer -1..1, throttle/brake 0..1. */
  drive() {
    const left = this.keys.has('ArrowLeft') || this.keys.has('KeyA');
    const right = this.keys.has('ArrowRight') || this.keys.has('KeyD');
    const up = this.keys.has('ArrowUp') || this.keys.has('KeyW');
    const down = this.keys.has('ArrowDown') || this.keys.has('KeyS');
    return {
      steer: (right ? 1 : 0) - (left ? 1 : 0),
      throttle: up ? 1 : 0,
      brake: down ? 1 : 0,
    };
  }

  /** True once per physical press of a code; consumes the whole pressed set per frame via endFrame. */
  wasPressed(code) {
    return this.pressed.has(code);
  }

  /** Touch steering: holding the left/right third of the canvas steers that way. */
  touchDrive() {
    if (!this.mouse.down) return null;
    return { steer: this.mouse.x < 480 ? -1 : 1, throttle: 1, brake: 0 };
  }

  endFrame() {
    this.pressed.clear();
    this.clicks.length = 0;
  }
}

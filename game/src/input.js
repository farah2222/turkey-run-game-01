// Gobble Dash — keyboard and mouse, one small input box. The game reads held keys,
// edge-triggered presses (jump, dash, pause) and clicks, so the world never reads
// the DOM directly. Clicks on the canvas also jump, so a mouse-only player can run.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.held = new Set();
    this.pressed = new Set();
    this.clicks = [];
    this.anyKey = false;
    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      this.held.add(event.code);
      this.pressed.add(event.code);
      this.anyKey = true;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
    });
    window.addEventListener('keyup', (event) => {
      this.held.delete(event.code);
    });
    window.addEventListener('blur', () => {
      this.held.clear();
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
      const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
      this.clicks.push({ x, y });
      this.anyKey = true;
    });
  }

  get jumpHeld() {
    return this.held.has('Space') || this.held.has('ArrowUp') || this.held.has('KeyW');
  }

  get slideHeld() {
    return this.held.has('ArrowDown') || this.held.has('KeyS');
  }

  get dashHeld() {
    return this.held.has('ShiftLeft') || this.held.has('ShiftRight') || this.held.has('KeyX');
  }

  /** True once, on the frame the key went down. */
  wasPressed(...codes) {
    return codes.some((code) => this.pressed.has(code));
  }

  /** The jump edge: a key press, or a click anywhere on the canvas. */
  get jumpPressed() {
    return this.wasPressed('Space', 'ArrowUp', 'KeyW') || this.clicks.length > 0;
  }

  get pausePressed() {
    return this.wasPressed('KeyP', 'Escape');
  }

  get mutePressed() {
    return this.wasPressed('KeyM');
  }

  get restartPressed() {
    return this.wasPressed('KeyR', 'Enter');
  }

  get startPressed() {
    return this.wasPressed('Enter', 'Space') || this.clicks.length > 0;
  }

  /** Consume this frame's edges; call once per frame, after the world reads them. */
  endFrame() {
    this.pressed.clear();
    this.clicks.length = 0;
    this.anyKey = false;
  }
}

// Input: mouse position and clicks, keyboard shortcuts, and the
// little helper that maps a screen point onto the canvas (the canvas
// scales to fit the window, so clicks need un-scaling).

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouse = { x: -100, y: -100, inside: false };
    this.clicked = null; // {x, y} consumed once by the game loop
    this.keys = new Set();
    this.onKey = null; // (code) => void, set by the game
    this.onClick = null; // (x, y) => void, set by the game

    canvas.addEventListener('mousemove', (e) => {
      const p = this.toCanvas(e.clientX, e.clientY);
      this.mouse = { x: p.x, y: p.y, inside: true };
    });
    canvas.addEventListener('mouseleave', () => { this.mouse.inside = false; });
    canvas.addEventListener('mousedown', (e) => {
      const p = this.toCanvas(e.clientX, e.clientY);
      this.mouse = { x: p.x, y: p.y, inside: true };
      if (this.onClick) this.onClick(p.x, p.y);
    });
    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (!e.repeat) {
        this.keys.add(e.code);
        if (this.onKey) this.onKey(e.code);
      }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
  }

  toCanvas(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * this.canvas.width,
      y: ((clientY - rect.top) / rect.height) * this.canvas.height,
    };
  }
}

export function pointIn(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

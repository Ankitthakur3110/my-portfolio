// The whole crew, gathered into a globe beside the contact details. It keeps turning while
// it is in view, and faster when the pointer moves.

const COUNT = 72;
const CRUISE = 0.35; // radians per second
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const ARROW = 'M-8 -9 L8 0 L0.6 2 L-3 9 Z';

export class CrewGlobe {
  private readonly events = new AbortController();
  private readonly observer: IntersectionObserver;
  private readonly points = Array.from({ length: COUNT }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / COUNT;
    const r = Math.sqrt(1 - y * y);
    return { x: Math.cos(i * GOLDEN) * r, y, z: Math.sin(i * GOLDEN) * r };
  });
  private readonly arrow = new Path2D(ARROW);
  private angle = 0;
  private speed = 0;
  private visible = false;
  private paused = false;
  private gathered = 0; // 0 scattered, 1 in place
  private last = 0;
  private frame = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly palette: () => string[],
    private readonly still: boolean,
  ) {
    if (still) this.gathered = 1;
    this.observer = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      if (!this.visible) return;
      if (!still) this.speed = 2.2;
      this.wake();
    }, { threshold: 0.1 });
    this.observer.observe(canvas);
    if (!still) {
      canvas.parentElement!.addEventListener(
        'pointermove',
        (e) => {
          this.speed = Math.max(-2, Math.min(2, this.speed + e.movementX * 0.012));
          this.wake();
        },
        { signal: this.events.signal },
      );
    }
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.observer.disconnect();
    this.events.abort();
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    this.wake();
  }

  wake() {
    cancelAnimationFrame(this.frame);
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.angle += this.speed * dt;
    const cruise = this.still || this.paused ? 0 : CRUISE;
    this.speed += (cruise - this.speed) * (1 - Math.exp(-dt * 0.9));
    if (this.speed) this.gathered = Math.min(1, this.gathered + dt / 1.3);
    this.draw();
    const busy = Math.abs(this.speed) > 0.03 || this.gathered < 1;
    if (this.visible && busy && !(this.paused && this.gathered >= 1)) this.frame = requestAnimationFrame(this.tick);
  };

  private draw() {
    const { canvas } = this;
    const g = canvas.getContext('2d');
    if (!g) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * scale;
    canvas.height = height * scale;
    g.scale(scale, scale);
    const colors = this.palette();
    const out = 1 - (1 - this.gathered) ** 3;
    const radius = Math.min(width, height) * (0.4 + 0.5 * (1 - out));
    const cos = Math.cos(this.angle);
    const sin = Math.sin(this.angle);
    this.points
      .map((p, i) => ({ x: p.x * cos + p.z * sin, y: p.y, z: p.z * cos - p.x * sin, color: colors[i % colors.length] }))
      .sort((a, b) => a.z - b.z)
      .forEach((p) => {
        const near = (p.z + 1) / 2;
        g.save();
        g.translate(width / 2 + p.x * radius, height / 2 + p.y * radius);
        // Each points along its own turn round the globe.
        g.rotate(Math.atan2(p.y * 0.5, p.z >= 0 ? 1 : -1));
        g.scale(0.35 + near * 1.05, 0.35 + near * 1.05);
        g.globalAlpha = (0.25 + near * 0.75) * out;
        g.fillStyle = p.color;
        g.fill(this.arrow);
        g.restore();
      });
  }
}

// A flock of small cursors that never stops moving behind the page. They chase two points
// that wander round the window, keep a little apart, and part for the visitor's pointer.
// Under the first screen, a floor of light runs towards the visitor. Beside some titles they
// gather into a shape and hold it until the title scrolls away.

const COUNT = 170;
const COUNT_SMALL = 46; // phones: less to draw, and less in the way
const SMALL = 860;
const FREE = 7; // one in this many never joins a shape
const SPRITE = 48; // px, room for the glow
const ARROW = 'M2 1.5 L18 10 L10.6 12.2 L7 19.5 Z';
const HEADING = 2.37; // the arrow is drawn pointing up and to the left
const SHY = 150; // px kept clear around the pointer

interface Bird {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: number;
  /** Its own place in the flock. */
  angle: number;
  reach: number;
  heading: number;
  /** Fades to nearly nothing over text. */
  shown: number;
}

interface Shape {
  el: HTMLElement;
  /** Where each cursor goes, from 0 to 1 across the element. */
  spots: { x: number; y: number }[];
}

export class CrewSwarm {
  private readonly events = new AbortController();
  private readonly birds: Bird[];
  private sprites: HTMLCanvasElement[] = [];
  private pointer = { x: -1e4, y: -1e4 };
  private frame = 0;
  private last = 0;
  private clock = 0;
  private paused = false;
  private floor = '';
  private readonly shapes: Shape[];
  private formed: { shape: Shape; box: DOMRect } | null = null;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly palette: () => string[],
    shapes: HTMLElement[],
    private readonly quiet: HTMLElement[],
  ) {
    this.shapes = shapes.map((el) => ({ el, spots: this.trace(el) }));
    const width = window.innerWidth;
    const height = window.innerHeight;
    const count = width > SMALL ? COUNT : COUNT_SMALL;
    this.birds = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0,
      vy: 0,
      size: 0.35 + Math.random() ** 2 * 0.85,
      color: i % 8,
      angle: Math.random() * Math.PI * 2,
      reach: 0.25 + Math.random() * 0.75,
      heading: 0,
      shown: 1,
    }));
    const { signal } = this.events;
    window.addEventListener('pointermove', (e) => (this.pointer = { x: e.clientX, y: e.clientY }), {
      signal,
      passive: true,
    });
    document.addEventListener('pointerleave', () => (this.pointer = { x: -1e4, y: -1e4 }), { signal });
    this.recolor();
    this.setPaused(false);
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.events.abort();
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    cancelAnimationFrame(this.frame);
    this.last = performance.now();
    if (!paused) this.frame = requestAnimationFrame(this.tick);
  }

  /** Draws each colour once with its glow, which is far cheaper than glowing every frame. */
  recolor() {
    this.floor = getComputedStyle(this.canvas).color;
    this.sprites = this.palette().map((color) => {
      const sprite = document.createElement('canvas');
      sprite.width = sprite.height = SPRITE * 2;
      const g = sprite.getContext('2d')!;
      g.scale(2, 2);
      g.translate(SPRITE / 2 - 10, SPRITE / 2 - 10);
      g.fillStyle = color;
      g.shadowColor = color;
      g.shadowBlur = 22;
      g.fill(new Path2D(ARROW));
      return sprite;
    });
    if (this.paused) this.draw();
  }

  private tick = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.clock += dt;
    this.fly(dt);
    this.draw();
    if (!this.paused) this.frame = requestAnimationFrame(this.tick);
  };

  /** Draws the shape's text off screen and spreads the cursors over its ink. */
  private trace(el: HTMLElement) {
    const canvas = document.createElement('canvas');
    const width = (canvas.width = 480);
    const height = (canvas.height = 220);
    const g = canvas.getContext('2d', { willReadFrequently: true })!;
    g.font = `560 210px ${getComputedStyle(el).fontFamily}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(el.dataset.shape ?? '', width / 2, height / 2 + 8, width);
    const { data } = g.getImageData(0, 0, width, height);
    const ink: { x: number; y: number }[] = [];
    for (let y = 0; y < height; y += 4) {
      for (let x = 0; x < width; x += 4) {
        if (data[(y * width + x) * 4 + 3] > 128) ink.push({ x: x / width, y: y / height });
      }
    }
    // Keep picking the point farthest from its neighbours, for an even spread.
    const spots: { x: number; y: number }[] = [];
    for (let i = 0; i < COUNT && ink.length; i++) {
      let best = ink[0];
      let room = -1;
      for (let attempt = 0; attempt < 14; attempt++) {
        const spot = ink[Math.floor(Math.random() * ink.length)];
        const gap = Math.min(...spots.map((s) => Math.hypot((s.x - spot.x) * width, (s.y - spot.y) * height)), 1e3);
        if (gap > room) [best, room] = [spot, gap];
      }
      spots.push(best);
    }
    return spots;
  }

  /** The shape on screen now, if any. */
  private look() {
    this.formed = null;
    let nearest = Infinity;
    for (const shape of this.shapes) {
      const box = shape.el.getBoundingClientRect();
      const middle = box.top + box.height / 2;
      const away = Math.abs(middle - window.innerHeight * 0.25);
      if (!box.width || middle < 40 || middle > window.innerHeight * 0.9 || away > nearest) continue;
      nearest = away;
      this.formed = { shape, box };
    }
  }

  private fly(dt: number) {
    this.look();
    const { formed } = this;
    const quiet = this.quiet
      .map((el) => el.getBoundingClientRect())
      .filter((box) => box.bottom > 0 && box.top < window.innerHeight);
    const t = this.clock;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const leaders = [
      { x: width * (0.5 + 0.44 * Math.sin(t * 0.31)), y: height * (0.48 + 0.36 * Math.sin(t * 0.47 + 1)) },
      { x: width * (0.5 + 0.44 * Math.sin(t * 0.27 + 3.4)), y: height * (0.52 + 0.36 * Math.cos(t * 0.39)) },
    ];
    // The flock breathes: it bunches up, then opens out.
    const spread = Math.min(width, height) * (0.3 + 0.17 * Math.sin(t * 0.55));
    this.birds.forEach((bird, i) => {
      const leader = leaders[i % 2];
      const turn = bird.angle + t * (0.5 + bird.reach * 0.35);
      const spot = i % FREE ? formed?.shape.spots[i] : undefined;
      let goalX = leader.x + Math.cos(turn) * spread * bird.reach * 1.5;
      let goalY = leader.y + Math.sin(turn * 1.3) * spread * bird.reach;
      if (spot && formed) {
        const { box } = formed;
        goalX = box.left + spot.x * box.width + Math.sin(t * 1.7 + spot.y * 7) * 2.5;
        goalY = box.top + spot.y * box.height + Math.cos(t * 1.4 + spot.x * 9) * 3.5;
      }
      const pull = spot ? 26 : 1.5;
      bird.vx += (goalX - bird.x) * pull * dt;
      bird.vy += (goalY - bird.y) * pull * dt;
      const dx = bird.x - this.pointer.x;
      const dy = bird.y - this.pointer.y;
      const near = Math.hypot(dx, dy);
      if (near < SHY && near > 0) {
        const push = (1 - near / SHY) * (spot ? 9000 : 2600) * dt;
        bird.vx += (dx / near) * push;
        bird.vy += (dy / near) * push;
      }
      const drag = Math.exp(-dt * (spot ? 6 : 1.3));
      bird.vx *= drag;
      bird.vy *= drag;
      bird.x += bird.vx * dt;
      bird.y += bird.vy * dt;
      // In flight they face where they are going. At rest they sit like ordinary cursors.
      const target = Math.hypot(bird.vx, bird.vy) > 40 ? Math.atan2(bird.vy, bird.vx) + HEADING : 0;
      const turnBy = Math.atan2(Math.sin(target - bird.heading), Math.cos(target - bird.heading));
      bird.heading += turnBy * (1 - Math.exp(-dt * 9));
      const overText = quiet.some(
        (box) => bird.x > box.left - 14 && bird.x < box.right + 14 && bird.y > box.top - 12 && bird.y < box.bottom + 12,
      );
      bird.shown += ((overText ? 0.05 : 1) - bird.shown) * (1 - Math.exp(-dt * 8));
    });
  }

  private drawFloor(g: CanvasRenderingContext2D, width: number, height: number) {
    const seen = 1 - window.scrollY / (window.innerHeight * 0.8);
    if (seen <= 0) return;
    const horizon = height * (0.5 - (1 - seen) * 0.5);
    const depth = height - horizon + height * 0.1;
    g.strokeStyle = this.floor;
    g.lineWidth = Math.max(1, height / 520);
    // Lines across, each one coming closer and wrapping round to the horizon again.
    const step = (this.clock * 0.55) % 1;
    for (let i = 0; i < 16; i++) {
      const near = 1 / (1 + (15 - i + 1 - step) * 0.55);
      g.globalAlpha = seen * Math.min(1, near * 1.5) * 0.75;
      g.beginPath();
      g.moveTo(0, horizon + depth * near);
      g.lineTo(width, horizon + depth * near);
      g.stroke();
    }
    // Lines away, fading out before they meet.
    const fade = g.createLinearGradient(0, horizon, 0, height);
    fade.addColorStop(0.06, 'transparent');
    fade.addColorStop(0.75, this.floor);
    g.strokeStyle = fade;
    g.globalAlpha = seen * 0.75;
    g.beginPath();
    for (let i = -18; i <= 18; i++) {
      g.moveTo(width / 2 + i * width * 0.012, horizon);
      g.lineTo(width / 2 + i * width * 0.13, horizon + depth);
    }
    g.stroke();
  }

  private draw() {
    const g = this.canvas.getContext('2d');
    if (!g) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.round(this.canvas.clientWidth * ratio);
    const height = Math.round(this.canvas.clientHeight * ratio);
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, width, height);
    this.drawFloor(g, width, height);
    for (const [i, bird] of this.birds.entries()) {
      const { heading } = bird;
      const placed = !!this.formed && i % FREE > 0;
      const scale = (placed ? 0.62 : bird.size) * ratio;
      g.setTransform(
        Math.cos(heading) * scale,
        Math.sin(heading) * scale,
        -Math.sin(heading) * scale,
        Math.cos(heading) * scale,
        bird.x * ratio,
        bird.y * ratio,
      );
      g.globalAlpha = (placed ? 0.95 : 0.3 + bird.size * 0.5) * bird.shown;
      g.drawImage(this.sprites[bird.color], -SPRITE / 2, -SPRITE / 2, SPRITE, SPRITE);
    }
  }
}

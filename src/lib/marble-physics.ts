// Marbles that fall through a heading and bounce off the real shapes of its letters.

const COLORS = ['#ff5a43', '#ffc83d', '#6fdcb4', '#b9a0ff', '#79bdff'];
const CREAM = '#f8eedb';
const GRAVITY = 1300;
const MAX_MARBLES = 70;
const LIFETIME = 7; // seconds before a marble starts to shrink away
const POINTER_REACH = 90;
const STEP = 1 / 120;
const PROBES = Array.from({ length: 16 }, (_, i) => ({ x: Math.cos((i * Math.PI) / 8), y: Math.sin((i * Math.PI) / 8) }));

type RGB = [number, number, number];

interface Marble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  age: number;
  still: number;
}

interface Letter {
  el: HTMLElement;
  x: number;
  y: number;
  w: number;
  h: number;
  /** 1 right after a hit, fading to 0. */
  glow: number;
  drawn: number;
  color: RGB;
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const BASE = rgb(CREAM);
const spread = (size: number) => (Math.random() - 0.5) * size;

export class MarblePhysics {
  width = 0;
  pointer: { x: number; y: number } | null = null;

  private height = 0;
  private marbles: Marble[] = [];
  private letters: Letter[] = [];
  private radius = 12;
  private wait = 0;
  private pending = 0;
  private mask: Uint8ClampedArray = new Uint8ClampedArray();
  private maskWidth = 0;
  private maskHeight = 0;
  private floorLeft = 0;
  private floorRight = 0;
  private readonly canvas: HTMLCanvasElement;

  constructor(readonly box: HTMLElement) {
    this.canvas = box.querySelector('canvas') as HTMLCanvasElement;
    this.fit();
  }

  /** Measures the box and draws its letters into a mask the marbles can hit. */
  fit() {
    const { box, canvas } = this;
    this.width = box.offsetWidth;
    this.height = box.offsetHeight;
    const spans = [...box.querySelectorAll<HTMLElement>('[data-letter]')];
    if (!this.width || !this.height || !spans.length) return;

    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = this.width * scale;
    canvas.height = this.height * scale;
    canvas.getContext('2d')?.setTransform(scale, 0, 0, scale, 0, 0);

    const sheet = document.createElement('canvas');
    sheet.width = this.maskWidth = Math.ceil(this.width);
    sheet.height = this.maskHeight = Math.ceil(this.height);
    const g = sheet.getContext('2d', { willReadFrequently: true });
    if (!g) return;
    const css = getComputedStyle(spans[0]);
    g.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    this.radius = clamp(parseFloat(css.fontSize) * 0.075, 6, 15);
    this.letters = spans.map((el) => {
      const text = el.textContent ?? '';
      const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = g.measureText(text);
      const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = el;
      g.fillText(text, x, y + (h - up - down) / 2 + up);
      return { el, x, y, w, h, glow: 0, drawn: -1, color: BASE };
    });
    this.mask = g.getImageData(0, 0, sheet.width, sheet.height).data;
    this.floorLeft = this.height - Math.max(34, this.height * 0.09);
    this.floorRight = this.height - 8;
  }

  burst(x: number, y: number, count: number) {
    for (let i = 0; i < count; i++) this.add(x + spread(60), y - Math.random() * 40, spread(420), -Math.random() * 380);
  }

  /** Marbles across the whole width. */
  pour() {
    for (let i = 0; i < 6; i++) this.burst(this.width * (0.15 + 0.14 * i), 60, 4);
  }

  /** Moves time on in small fixed steps, so marbles cannot pass through letters. */
  advance(seconds: number) {
    if (!this.letters.length) return;
    this.pending += seconds;
    for (; this.pending >= STEP; this.pending -= STEP) this.step();
  }

  draw() {
    const g = this.canvas.getContext('2d');
    if (!g || !this.letters.length) return;
    g.clearRect(0, 0, this.width, this.height);
    g.strokeStyle = CREAM;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(0, this.floorLeft + 2.5);
    g.lineTo(this.width, this.floorRight + 2.5);
    g.stroke();
    for (const { x, y, r, color } of this.marbles) {
      disc(g, x, y, r, color);
      disc(g, x - r * 0.32, y - r * 0.36, r * 0.27, 'rgba(255, 255, 255, 0.75)');
    }
    for (const letter of this.letters) {
      const { el, glow, color } = letter;
      if (glow === letter.drawn) continue;
      letter.drawn = glow;
      const mix = Math.min(1, glow * 1.4);
      el.style.color = `rgb(${BASE.map((v, i) => Math.round(v + (color[i] - v) * mix)).join()})`;
      el.style.transform = `translateY(${(Math.sin(glow * 9) * glow * 7).toFixed(2)}px)`;
    }
  }

  private add(x: number, y: number, vx: number, vy: number) {
    if (this.marbles.length > MAX_MARBLES) this.marbles.shift();
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.marbles.push({ x, y, vx, vy, color, age: 0, still: 0, r: this.radius * (0.8 + Math.random() * 0.45) });
  }

  private solid(x: number, y: number) {
    const col = Math.floor(x);
    const row = Math.floor(y);
    if (col < 0 || row < 0 || col >= this.maskWidth || row >= this.maskHeight) return false;
    return this.mask[(row * this.maskWidth + col) * 4 + 3] > 120;
  }

  private light(x: number, y: number, color: string) {
    const letter = this.letters.find((l) => x >= l.x - 4 && x <= l.x + l.w + 4 && y >= l.y && y <= l.y + l.h);
    if (!letter) return;
    letter.glow = 1;
    letter.color = rgb(color);
  }

  private step() {
    this.wait -= STEP;
    if (this.wait < 0) {
      this.wait = 0.11 + Math.random() * 0.17;
      this.add(this.width * (0.12 + Math.random() * 0.76), -20, spread(160), 0);
    }
    for (const marble of this.marbles) {
      this.move(marble);
      this.hitLetters(marble);
      this.hitFloor(marble);
      this.keepMoving(marble);
    }
    this.hitEachOther();
    this.marbles = this.marbles.filter(
      (m) => m.r > 1 && m.x < this.width + 40 && m.x > -40 && m.y < this.height + 60,
    );
    for (const letter of this.letters) letter.glow = Math.max(0, letter.glow - STEP * 1.5);
  }

  private move(m: Marble) {
    m.vy += GRAVITY * STEP;
    m.age += STEP;
    if (m.age > LIFETIME) m.r -= 28 * STEP;
    if (this.pointer) {
      const dx = m.x - this.pointer.x;
      const dy = m.y - this.pointer.y;
      const distance = Math.hypot(dx, dy) || 1;
      if (distance < POINTER_REACH) {
        m.vx += (dx / distance) * 5200 * STEP;
        m.vy += (dy / distance) * 5200 * STEP;
      }
    }
    m.x += m.vx * STEP;
    m.y += m.vy * STEP;
  }

  private hitLetters(m: Marble) {
    let nx = 0;
    let ny = 0;
    let touching = 0;
    let at = { x: m.x, y: m.y };
    for (const probe of PROBES) {
      const x = m.x + probe.x * m.r;
      const y = m.y + probe.y * m.r;
      if (!this.solid(x, y)) continue;
      nx -= probe.x;
      ny -= probe.y;
      touching++;
      at = { x, y };
    }
    if (!touching) return;
    let length = Math.hypot(nx, ny);
    if (length < 0.01) [nx, ny, length] = [0, -1, 1]; // surrounded, so push it up
    nx /= length;
    ny /= length;
    const push = Math.min(3, 0.5 * touching);
    m.x += nx * push;
    m.y += ny * push;
    if (bounce(m, nx, ny, 0.58)) this.light(at.x, at.y, m.color);
  }

  private hitFloor(m: Marble) {
    const slope = (this.floorRight - this.floorLeft) / this.width;
    const length = Math.hypot(1, slope);
    const gap = (this.floorLeft + slope * m.x - m.y) / length;
    if (gap >= m.r) return;
    const nx = slope / length;
    const ny = -1 / length;
    m.x += nx * (m.r - gap);
    m.y += ny * (m.r - gap);
    bounce(m, nx, ny, 0.4);
    m.vx += 260 * STEP; // roll downhill
  }

  /** A marble stuck on a letter hops off. */
  private keepMoving(m: Marble) {
    m.still = Math.hypot(m.vx, m.vy) < 60 ? m.still + STEP : 0;
    if (m.still < 0.9) return;
    m.still = 0;
    m.vy = -430 - Math.random() * 260;
    m.vx = spread(520);
    this.light(m.x, m.y + m.r + 3, m.color);
  }

  private hitEachOther() {
    const { marbles } = this;
    for (let i = 0; i < marbles.length; i++) {
      for (let j = i + 1; j < marbles.length; j++) {
        const a = marbles[i];
        const b = marbles[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const reach = a.r + b.r;
        if (Math.abs(dx) > reach || Math.abs(dy) > reach) continue;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance >= reach) continue;
        const nx = dx / distance;
        const ny = dy / distance;
        const overlap = (reach - distance) / 2;
        a.x -= nx * overlap;
        a.y -= ny * overlap;
        b.x += nx * overlap;
        b.y += ny * overlap;
        const speed = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (speed >= 0) continue;
        a.vx += speed * 0.85 * nx;
        a.vy += speed * 0.85 * ny;
        b.vx -= speed * 0.85 * nx;
        b.vy -= speed * 0.85 * ny;
      }
    }
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function disc(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

/** Reflects a marble off a surface facing (nx, ny). Returns whether it was a real hit, not just resting. */
function bounce(m: Marble, nx: number, ny: number, spring: number) {
  const speed = m.vx * nx + m.vy * ny;
  if (speed >= 0) return false;
  const hard = speed < -90;
  const back = hard ? 1 + spring : 1;
  m.vx -= back * speed * nx;
  m.vy -= back * speed * ny;
  return hard;
}

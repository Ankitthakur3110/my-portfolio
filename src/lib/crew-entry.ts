// The way in. A swarm of cursors spirals together into a corridor of eight doorways, one per
// skill, and the camera flies through it, leaning with the pointer. The site itself waits
// behind the last door and grows until you are standing in it.

interface Spot {
  x: number;
  y: number;
  /** Distance from the starting point. At a distance of 1 a door would fill the window. */
  z: number;
  roll: number;
}

interface Door extends Spot {
  name: string;
  color: string;
}

interface Mote {
  angle: number;
  radius: number;
  z: number;
  size: number;
  door: number;
}

interface Scene {
  g: CanvasRenderingContext2D;
  width: number;
  height: number;
  time: number;
  camera: number;
  speed: number;
  view: { x: number; y: number };
  ink: string;
  canvas: string;
  font: string;
}

const SWARM = 0.8; // the swarm spiralling in
const DRAW_AT = 0.1;
const DRAW = 0.34; // one door
const STAGGER = 0.055;
const FLY_AT = 0.75;
const FLY = 1.85;
const BURST = 0.75;
const FIRST_DOOR = 1.3;
const GAP = 0.66;
const DOOR = 0.94; // of the window, so doors sit just inside its edges
const BEHIND = 0.28; // closer than this has gone past us
const MOTES = 130;
const LEAN = 0.05;
const FONT_WAIT = 2500; // ms
const SEEN = 'crew-entered';
const WALLS = [0.55, 1, 1.5, 0.85]; // ceiling, right, floor, left: light comes from below

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
/** Gathers speed, then slows down on arrival. */
const flight = (t: number) => (t < 0.55 ? (t / 0.55) ** 2.4 * 0.62 : 0.62 + 0.38 * easeOut((t - 0.55) / 0.45));
/** Repeatable scatter, so every visit looks composed. */
const scatter = (i: number, salt: number) => {
  const value = Math.sin(i * salt) * 43758.5453;
  return value - Math.floor(value);
};

export class CrewEntry {
  private readonly canvas: HTMLCanvasElement;
  private readonly skip: HTMLElement;
  private readonly arrow = new Path2D('M2 1.5 L18 10 L10.6 12.2 L7 19.5 Z');
  private events = new AbortController();
  private doors: Door[] = [];
  private motes: Mote[] = [];
  private site: Spot = { x: 0, y: 0, z: 0, roll: 0 };
  private pointer = { x: 0, y: 0 };
  private lean = { x: 0, y: 0 };
  private lastCamera = 0;
  private lastTime = 0;
  private frame = 0;
  private started = 0;
  private done: (() => void) | null = null;

  /**
   * @param cover sits over the page and holds the canvas and the skip button
   * @param page the site, which is scaled down to wait at the end
   */
  constructor(
    private readonly cover: HTMLElement,
    private readonly page: HTMLElement,
  ) {
    this.canvas = cover.querySelector('canvas')!;
    this.skip = cover.querySelector('button')!;
  }

  /**
   * Plays the entrance, once per visit unless asked for. Resolves once the visitor is in, or
   * straight away if it does not suit them.
   */
  async run(asked = false) {
    this.finish();
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || window.scrollY > 0 || window.location.hash || (!asked && this.seen())) return;
    this.cover.hidden = false;
    this.skip.style.opacity = '';
    this.cover.style.animation = 'none'; // the stylesheet's way out if this script never runs
    this.page.inert = true;
    this.events = new AbortController();
    const { signal } = this.events;
    const arrived = new Promise<void>((resolve) => (this.done = resolve));
    const skip = () => this.finish();
    for (const type of ['pointerdown', 'wheel', 'keydown']) {
      window.addEventListener(type, skip, { signal, passive: true });
    }
    window.addEventListener(
      'pointermove',
      (e) => {
        this.pointer = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
      },
      { signal },
    );
    await Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, FONT_WAIT))]);
    if (!signal.aborted) {
      this.layOut();
      this.started = performance.now();
      this.cover.style.background = 'none';
      this.tick(this.started);
    }
    return arrived;
  }

  private seen() {
    try {
      const seen = window.sessionStorage.getItem(SEEN) !== null;
      window.sessionStorage.setItem(SEEN, '1');
      return seen;
    } catch {
      return false; // storage can be blocked
    }
  }

  /** Ends everything at once and puts the page back exactly as it was. */
  finish() {
    cancelAnimationFrame(this.frame);
    this.release();
    this.cover.hidden = true;
    this.cover.style.background = '';
    this.cover.style.pointerEvents = '';
  }

  /** Hands the page over to the visitor. */
  private release() {
    this.events.abort();
    this.page.inert = false;
    for (const property of ['transform', 'transform-origin', 'clip-path', 'opacity']) {
      this.page.style.removeProperty(property);
    }
    this.done?.();
    this.done = null;
  }

  private layOut() {
    this.doors = [...this.page.querySelectorAll<HTMLElement>('[data-skill]')].map((button, i) => ({
      name: button.dataset.skill ?? '',
      color: getComputedStyle(button).color,
      z: FIRST_DOOR + i * GAP,
      // The corridor winds a little, so it reads as a space and not a target.
      x: Math.sin(i * 0.95) * 0.13,
      y: Math.cos(i * 1.25) * 0.075,
      roll: Math.sin(i * 0.8 + 0.4) * 0.06,
    }));
    this.site.z = FIRST_DOOR + this.doors.length * GAP;
    this.motes = Array.from({ length: MOTES }, (_, i) => ({
      angle: scatter(i, 12.9898) * Math.PI * 2,
      radius: 0.62 + scatter(i, 78.233) * 0.75, // outside the corridor
      z: 0.5 + scatter(i, 37.719) * this.site.z,
      size: 0.5 + scatter(i, 93.989) * 0.8,
      door: i % this.doors.length,
    }));
    this.lean = { x: 0, y: 0 };
    this.lastCamera = 0;
    this.lastTime = 0;
  }

  private tick = (now: number) => {
    const time = Math.max(0, (now - this.started) / 1000);
    const progress = clamp((time - FLY_AT) / FLY, 0, 1);
    const scene = this.prepare(time, progress);
    if (!scene) return this.finish();

    if (progress < 1) {
      const scale = 1 / (this.site.z - scene.camera);
      const appear = clamp((time - DRAW_AT - 0.4) / 0.35, 0, 1);
      this.skip.style.opacity = `${clamp((0.6 - progress) * 8, 0, 1)}`;
      this.placePage(scene, scale, appear);
      this.drawWalls(scene);
      this.drawMotes(scene);
      this.drawSiteEdge(scene, scale, appear);
      this.drawDoors(scene);
    } else {
      if (this.done) {
        // Landed: the page is theirs while the burst plays out over it.
        this.release();
        this.cover.style.pointerEvents = 'none';
      }
      const burst = (time - FLY_AT - FLY) / BURST;
      if (burst >= 1) return this.finish();
      this.drawBurst(scene, burst);
    }
    this.frame = requestAnimationFrame(this.tick);
  };

  private prepare(time: number, progress: number): Scene | null {
    const g = this.canvas.getContext('2d');
    if (!g) return null;
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    if (this.canvas.width !== Math.round(width * ratio) || this.canvas.height !== Math.round(height * ratio)) {
      this.canvas.width = Math.round(width * ratio);
      this.canvas.height = Math.round(height * ratio);
    }
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, width, height);

    const camera = flight(progress) * (this.site.z - 1);
    const dt = Math.max(0.001, time - this.lastTime);
    const speed = (camera - this.lastCamera) / dt;
    this.lastTime = time;
    this.lastCamera = camera;

    // Lean with the pointer, but arrive dead centre.
    const follow = 1 - Math.exp(-dt * 5);
    const reach = LEAN * (1 - progress ** 2);
    this.lean.x += (this.pointer.x * reach - this.lean.x) * follow;
    this.lean.y += (this.pointer.y * reach - this.lean.y) * follow;
    const settle = 1 - progress ** 6;
    const view = this.lookingAt(camera);
    const styles = getComputedStyle(this.page);
    return {
      g,
      width,
      height,
      time,
      camera,
      speed,
      view: { x: view.x + this.lean.x * settle, y: view.y + this.lean.y * settle },
      ink: styles.color,
      canvas: styles.backgroundColor,
      font: styles.fontFamily,
    };
  }

  /** Steers along the corridor: towards the next door, and dead centre by the end. */
  private lookingAt(camera: number) {
    const at = (camera + 1 - FIRST_DOOR) / GAP;
    const point = (i: number) => this.doors[i] ?? this.site;
    const i = Math.floor(at);
    const t = clamp(at - i, 0, 1);
    const smooth = t * t * (3 - 2 * t);
    const a = i < 0 ? this.site : point(i);
    const b = point(i + 1);
    return { x: a.x + (b.x - a.x) * smooth, y: a.y + (b.y - a.y) * smooth };
  }

  private placePage({ view, width, height }: Scene, scale: number, opacity: number) {
    const { style } = this.page;
    style.transformOrigin = `${width / 2}px ${height / 2}px`;
    style.transform = `translate(${-view.x * width * scale}px, ${-view.y * height * scale}px) scale(${scale})`;
    style.clipPath = `inset(0 0 ${Math.max(0, this.page.offsetHeight - height)}px 0)`;
    style.opacity = `${opacity}`;
  }

  // ---- Drawing ----

  /** The four corners of a door on screen, clockwise from the top left. */
  private corners({ camera, view, width, height }: Scene, spot: Spot, size: number) {
    const distance = Math.max(BEHIND, spot.z - camera);
    const turn = spot.roll * clamp(distance - 0.3, 0, 1);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => {
      const px = (sx * width * size) / 2;
      const py = (sy * height * size) / 2;
      return {
        x: width / 2 + ((spot.x - view.x) * width + px * Math.cos(turn) - py * Math.sin(turn)) / distance,
        y: height / 2 + ((spot.y - view.y) * height + px * Math.sin(turn) + py * Math.cos(turn)) / distance,
      };
    });
  }

  /** Tinted glass between each door and the next. It lights up as you pass through. */
  private drawWalls(scene: Scene) {
    const { g, camera, time } = scene;
    for (let i = this.doors.length - 1; i >= 0; i--) {
      const door = this.doors[i];
      const next = this.doors[i + 1];
      const end = next ?? this.site;
      if (end.z - camera < BEHIND) continue;
      const built = clamp((time - DRAW_AT - (i + 1) * STAGGER - DRAW * 0.7) / 0.4, 0, 1);
      if (!built) continue;
      const near = this.corners(scene, door, DOOR);
      const far = this.corners(scene, end, next ? DOOR : 1);
      const passing = Math.exp(-Math.abs(door.z - camera - 0.6) * 2.2);
      g.fillStyle = door.color;
      for (let side = 0; side < 4; side++) {
        const other = (side + 1) % 4;
        g.globalAlpha = built * WALLS[side] * (0.045 + passing * 0.13);
        g.beginPath();
        g.moveTo(near[side].x, near[side].y);
        g.lineTo(near[other].x, near[other].y);
        g.lineTo(far[other].x, far[other].y);
        g.lineTo(far[side].x, far[side].y);
        g.fill();
      }
      g.strokeStyle = scene.ink;
      g.lineWidth = 1;
      g.globalAlpha = built * 0.22;
      g.beginPath();
      near.forEach((corner, c) => {
        g.moveTo(corner.x, corner.y);
        g.lineTo(far[c].x, far[c].y);
      });
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  /** The swarm. It spirals in to surround the corridor, then streams past. */
  private drawMotes({ g, camera, view, width, height, time, speed }: Scene) {
    const gathered = easeOut(clamp(time / SWARM, 0, 1));
    g.lineCap = 'round';
    for (const mote of this.motes) {
      const distance = mote.z - camera;
      if (distance < 0.12) continue;
      const angle = mote.angle + (1 - gathered) * 2.6 + time * 0.06;
      const radius = mote.radius * (1 + (1 - gathered) * 2.2);
      const x = Math.cos(angle) * radius * width * 0.62;
      const y = Math.sin(angle) * radius * height * 0.8;
      const at = (d: number) => ({
        x: width / 2 + (x - view.x * width) / d,
        y: height / 2 + (y - view.y * height) / d,
      });
      const head = at(distance);
      const tail = at(distance + speed * 0.09);
      const color = this.doors[mote.door].color;
      const near = clamp(1.4 / distance, 0.2, 2.6) * mote.size;
      g.globalAlpha = clamp(time * 3, 0, 1) * clamp(1.15 - distance / this.site.z, 0.15, 0.95);
      const length = Math.hypot(head.x - tail.x, head.y - tail.y);
      if (length > 3) {
        const fade = g.createLinearGradient(head.x, head.y, tail.x, tail.y);
        fade.addColorStop(0, color);
        fade.addColorStop(1, 'transparent');
        g.strokeStyle = fade;
        g.lineWidth = near * 2.4;
        g.beginPath();
        g.moveTo(head.x, head.y);
        g.lineTo(tail.x, tail.y);
        g.stroke();
      }
      // While gathering they point along the spiral, in flight they point the way they stream.
      const heading = length > 3 ? Math.atan2(head.y - tail.y, head.x - tail.x) : angle - Math.PI / 2;
      g.save();
      g.translate(head.x, head.y);
      g.rotate(heading + 2.37); // the arrow is drawn pointing up and to the left
      g.scale(near * 0.8, near * 0.8);
      g.fillStyle = color;
      g.fill(this.arrow);
      g.restore();
    }
    g.globalAlpha = 1;
  }

  private drawSiteEdge({ g, view, width, height, ink }: Scene, scale: number, appear: number) {
    const w = width * scale;
    const h = height * scale;
    g.globalAlpha = appear * clamp((1 - scale) * 4, 0, 1);
    g.strokeStyle = ink;
    g.lineWidth = 2;
    g.strokeRect(width / 2 - view.x * w - w / 2, height / 2 - view.y * h - h / 2, w, h);
    g.globalAlpha = 1;
  }

  private drawDoors({ g, camera, view, width, height, time, canvas, font }: Scene) {
    for (let i = this.doors.length - 1; i >= 0; i--) {
      const door = this.doors[i];
      const distance = door.z - camera;
      if (distance < BEHIND) continue;
      const drawn = easeOut(clamp((time - DRAW_AT - i * STAGGER) / DRAW, 0, 1));
      if (drawn <= 0) continue;
      const scale = 1 / distance;
      const w = width * DOOR * scale;
      const h = height * DOOR * scale;
      g.save();
      g.translate(width / 2 + (door.x - view.x) * width * scale, height / 2 + (door.y - view.y) * height * scale);
      g.rotate(door.roll * clamp(distance - 0.3, 0, 1));
      const alpha = clamp((distance - BEHIND) * 3, 0, 1) * clamp(0.4 + scale, 0, 1);
      g.strokeStyle = door.color;
      const line = clamp(2.2 * scale + 0.8, 1.2, 10);
      // A soft glow, as a wider and fainter copy of the frame.
      g.globalAlpha = alpha * 0.18;
      g.lineWidth = line * 4.5;
      g.strokeRect(-w / 2, -h / 2, w * drawn, h * drawn);
      g.globalAlpha = alpha;
      g.lineWidth = line;
      g.strokeRect(-w / 2, -h / 2, w * drawn, h * drawn);

      // The skill's name on the threshold, big enough to fly over.
      const size = h * 0.105;
      if (size > 5) {
        g.save();
        g.beginPath();
        g.rect(-w / 2, -h / 2, w * drawn, h * drawn);
        g.clip();
        g.font = `800 ${size}px ${font}`;
        g.fillStyle = door.color;
        g.textBaseline = 'alphabetic';
        // Alternating floor and ceiling keeps neighbours from running into each other.
        g.fillText(door.name, -w / 2 + size * 0.3, i % 2 ? -h / 2 + size * 1.02 : h / 2 - size * 0.32);
        g.restore();
      }

      const handle = clamp(7 * scale + 3, 4, 22);
      g.fillStyle = canvas;
      for (const [x, y] of [[0, 0], [drawn, 0], [0, drawn]]) {
        g.beginPath();
        g.rect(-w / 2 + w * x - handle / 2, -h / 2 + h * y - handle / 2, handle, handle);
        g.fill();
        g.stroke();
      }
      const cursor = clamp(scale * 1.6, 0.5, 4);
      g.translate(-w / 2 + w * drawn, -h / 2 + h * drawn);
      g.scale(cursor, cursor);
      g.fillStyle = door.color;
      g.fill(this.arrow);
      g.restore();
    }
  }

  /** Eight frames rush outwards from the middle as you arrive. */
  private drawBurst({ g, width, height }: Scene, burst: number) {
    this.doors.forEach((door, i) => {
      const t = clamp((burst - i * 0.05) / 0.62, 0, 1);
      if (t <= 0 || t >= 1) return;
      const scale = 0.12 + easeOut(t) * 1.05;
      g.globalAlpha = (1 - t) * 0.9;
      g.strokeStyle = door.color;
      g.lineWidth = 2 + 7 * (1 - t);
      g.strokeRect((width / 2) * (1 - scale), (height / 2) * (1 - scale), width * scale, height * scale);
    });
    g.globalAlpha = 1;
  }
}

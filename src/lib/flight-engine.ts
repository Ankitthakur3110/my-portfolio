// Drives everything that moves: sideways paging, the rocket that circles key
// words, the starfield and the self-typing code. It reads the server-rendered
// page through data attributes and never adds content of its own, so the site
// stays readable without JavaScript.

interface Options {
  root: HTMLElement;
  scroller: HTMLElement;
  sky: HTMLCanvasElement;
  ship: HTMLCanvasElement;
  onPage: (index: number) => void;
  onMotion: (moving: boolean) => void;
}

interface Page {
  el: HTMLElement;
  words: HTMLElement[];
  lines: HTMLElement[];
  caret: HTMLElement | null;
}

const FLIGHT_SECONDS = 1.05;
const TRAIL_SECONDS = 0.75;
const TYPE_SPEED = 62; // characters per second
const STAR_COUNT = 260;
const HEADER_CLEARANCE = 84;
const NAV_CLEARANCE = 92;
const TAU = Math.PI * 2;

const COLORS = {
  bg: '#0c0e11',
  exhaust: '#ff8a5c',
  exhaustCore: '#fff1e8',
  exhaustFresh: '#ffe3d2',
  star: '#cfdcf0',
  route: '#38414d',
  rim: '#5a6a80',
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export class FlightEngine {
  private readonly pages: Page[];
  private readonly stars = Array.from({ length: STAR_COUNT }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    depth: 0.08 + 0.5 * (i / STAR_COUNT) ** 2,
    size: 0.9 + 1.65 * (i / STAR_COUNT),
  }));
  private readonly events = new AbortController();
  private readonly resize: ResizeObserver;
  private frameId = 0;
  private lastTime = 0;

  private width = 0;
  private height = 0;
  private moving = false;
  private current = 0;
  private flight: { page: number; from: number; to: number; t: number } | null = null;
  private landedAt = 0;
  private lastScroll = 0;
  private scrollSpeed = 0;

  private rocket = { x: 60, y: 500, vx: 300, vy: -200, angle: -0.6 };
  private trail: { x: number; y: number; age: number }[] = [];
  private word = 0;
  private lap = 0; // how far round the current word, 0 to 1
  private typed = 0;

  private wheel = { sum: 0, at: 0, size: 0, heldAt: 0 };

  constructor(private readonly o: Options) {
    this.pages = [...o.scroller.querySelectorAll<HTMLElement>('[data-page]')].map((el) => ({
      el,
      words: [...el.querySelectorAll<HTMLElement>('[data-word]')],
      lines: [...el.querySelectorAll<HTMLElement>('[data-line]')],
      caret: el.querySelector<HTMLElement>('[data-caret]'),
    }));

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.moving = !reduced.matches;
    this.fit();
    // A link such as /#skills has already scrolled the browser to that page.
    this.lastScroll = o.scroller.scrollLeft;
    this.enter(clamp(Math.round(o.scroller.scrollLeft / this.width) || 0, 0, this.pages.length - 1), false);
    this.setMotion(this.moving);
    this.listen(reduced);

    this.resize = new ResizeObserver(() => this.onResize());
    this.resize.observe(o.root);
    this.frameId = requestAnimationFrame(this.loop);
  }

  destroy() {
    cancelAnimationFrame(this.frameId);
    this.events.abort();
    this.resize.disconnect();
    this.o.scroller.style.scrollSnapType = '';
  }

  step(by: number) {
    this.goTo((this.flight?.page ?? this.current) + by);
  }

  goTo(index: number) {
    const page = clamp(index, 0, this.pages.length - 1);
    const { scroller } = this.o;
    const to = page * this.width;
    if (!this.flight && Math.abs(to - scroller.scrollLeft) < 2) return;
    if (page !== this.current) this.pages[page].el.scrollTop = 0;
    if (!this.moving) {
      scroller.scrollLeft = to;
      this.enter(page);
      return;
    }
    scroller.style.scrollSnapType = 'none';
    this.flight = { page, from: scroller.scrollLeft, to, t: 0 };
  }

  setMotion(moving: boolean) {
    this.moving = moving;
    this.o.onMotion(moving);
    if (moving) {
      this.word = 0;
      this.lap = 0;
      return;
    }
    if (this.flight) {
      const { page, to } = this.flight;
      this.land();
      this.o.scroller.scrollLeft = to;
      if (page !== this.current) this.enter(page);
    }
    this.showStill();
  }

  // ---- Input ----

  private listen(reduced: MediaQueryList) {
    const { root, scroller } = this.o;
    const { signal } = this.events;

    reduced.addEventListener('change', () => this.setMotion(!reduced.matches), { signal });

    root.addEventListener(
      'click',
      (e) => {
        if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        const hash = (e.target as Element).closest('a')?.getAttribute('href');
        const index = hash?.startsWith('#') ? this.pages.findIndex((p) => `#${p.el.id}` === hash) : -1;
        if (index < 0) return;
        e.preventDefault();
        this.goTo(index);
      },
      { signal },
    );

    root.addEventListener(
      'keydown',
      (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        const by = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        this.step(by);
      },
      { signal },
    );

    root.addEventListener('wheel', this.onWheel, { signal, passive: false });

    // Covers swipes, keyboard focus and anything else that scrolls natively.
    scroller.addEventListener(
      'scroll',
      () => {
        const index = Math.round(scroller.scrollLeft / this.width);
        if (index !== this.current && this.pages[index]) this.enter(index);
      },
      { signal },
    );

    this.pages.forEach((page, p) =>
      page.words.forEach((el, i) =>
        el.addEventListener(
          'pointerenter',
          () => {
            if (!this.moving || this.current !== p) return;
            this.word = i;
            this.lap = 0;
          },
          { signal },
        ),
      ),
    );
  }

  /** One wheel turn scrolls a tall page to its end first, then flies one page sideways. */
  private onWheel = (e: WheelEvent) => {
    if (e.ctrlKey) return; // pinch zoom
    const vertical = Math.abs(e.deltaY) >= Math.abs(e.deltaX);
    const delta = (vertical ? e.deltaY : e.deltaX) * (e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1);
    const now = performance.now();
    const w = this.wheel;
    const rested = now - w.at > 140;
    const stronger = Math.abs(delta) > w.size * 1.4 + 4;
    w.at = now;
    w.size = Math.abs(delta);

    const { el } = this.pages[this.current];
    const room = delta > 0 ? el.scrollHeight - el.clientHeight - el.scrollTop : el.scrollTop;
    if (!this.flight && vertical && room > 2) {
      w.sum = 0;
      w.heldAt = now;
      return;
    }

    e.preventDefault();
    if (this.flight || now - w.heldAt < 260) return;
    // Ignore the tail of a trackpad's momentum right after landing.
    if (now - this.landedAt < 700 && !rested && !stronger) return;
    if (rested) w.sum = 0;
    w.sum += delta;
    if (Math.abs(w.sum) > 30) {
      const by = Math.sign(w.sum);
      w.sum = 0;
      this.step(by);
    }
  };

  // ---- Pages ----

  private fit() {
    this.width = this.o.root.clientWidth || 1;
    this.height = this.o.root.clientHeight || 1;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    for (const canvas of [this.o.sky, this.o.ship]) {
      canvas.width = this.width * scale;
      canvas.height = this.height * scale;
      canvas.getContext('2d')?.setTransform(scale, 0, 0, scale, 0, 0);
    }
  }

  private onResize() {
    const page = this.flight?.page ?? this.current;
    if (this.flight) this.land();
    this.fit();
    this.o.scroller.scrollLeft = page * this.width;
    this.lastScroll = this.o.scroller.scrollLeft;
    if (page !== this.current) this.enter(page);
    if (!this.moving) this.showStill();
  }

  private enter(index: number, updateUrl = true) {
    this.current = index;
    this.word = 0;
    this.lap = 0;
    this.typed = 0;
    this.o.onPage(index);
    if (updateUrl) window.history.replaceState(null, '', `#${this.pages[index].el.id}`);
    if (this.moving) {
      this.mark(0);
      this.type(0);
    } else {
      this.showStill();
    }
  }

  private land() {
    this.flight = null;
    this.landedAt = performance.now();
    this.o.scroller.style.scrollSnapType = '';
  }

  /** Highlights every word before `upTo`, and part of the one it falls within. */
  private mark(upTo: number) {
    this.pages[this.current].words.forEach((el, i) => {
      el.style.setProperty('--marked', `${clamp(upTo - i, 0, 1) * 100}%`);
    });
  }

  private type(dt: number) {
    const { lines, caret } = this.pages[this.current];
    if (!lines.length) return;
    this.typed += dt * TYPE_SPEED;
    let left = this.typed;
    let active: { line: HTMLElement; part: number } | null = null;
    for (const line of lines) {
      const length = Math.max(4, line.textContent?.length ?? 0);
      const part = Math.floor(clamp(left, 0, length)) / length;
      line.style.clipPath = part < 1 ? `inset(0 ${100 - part * 100}% 0 0)` : '';
      if (left > 0) active = { line, part };
      left -= length;
    }
    if (!caret || !active) return;
    const { line, part } = active;
    caret.style.left = `${line.offsetLeft + (line.textContent?.trim() ? line.offsetWidth * part : 0) + 2}px`;
    caret.style.top = `${line.offsetTop + line.offsetHeight * 0.13}px`;
    const blink = left > 0 && Math.floor(this.typed / 34) % 2;
    caret.style.opacity = blink ? '0' : '0.85';
  }

  /** Paused or reduced motion: everything finished, rocket parked by the first word. */
  private showStill() {
    this.mark(Infinity);
    this.typed = 1e6;
    this.type(0);
    const r = this.rectOf(this.pages[this.current].words[0]);
    this.rocket = { x: r.x + r.width / 2 + 20, y: r.y - r.height / 2 - 16, vx: 0, vy: 0, angle: -0.7 };
    this.trail = [];
    this.scrollSpeed = 0;
    this.drawSky();
    this.drawShip();
  }

  /** Centre and size of an element, relative to the frame. */
  private rectOf(el: HTMLElement) {
    const a = el.getBoundingClientRect();
    const b = this.o.root.getBoundingClientRect();
    return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, width: a.width, height: a.height };
  }

  // ---- Animation ----

  private loop = (now: number) => {
    this.frameId = requestAnimationFrame(this.loop);
    const dt = Math.min(0.04, (now - this.lastTime) / 1000);
    this.lastTime = now;
    if (!this.moving || dt <= 0) return;

    this.moveScroll(dt);
    if (!this.flight || this.flight.t > 0.6) this.type(dt);
    this.steer(dt);
    this.drawSky();
    this.drawShip();
  };

  private moveScroll(dt: number) {
    const { scroller } = this.o;
    const { flight } = this;
    if (flight) {
      flight.t = Math.min(1, flight.t + dt / FLIGHT_SECONDS);
      const t = flight.t;
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      scroller.scrollLeft = flight.from + (flight.to - flight.from) * eased;
      if (t >= 1) {
        this.land();
        if (this.current !== flight.page) this.enter(flight.page);
      }
    }
    const scroll = scroller.scrollLeft;
    this.scrollSpeed += ((scroll - this.lastScroll) / dt - this.scrollSpeed) * 0.25;
    this.lastScroll = scroll;
  }

  /** Where the rocket wants to be: ahead during a flight, otherwise orbiting a word. */
  private target(dt: number) {
    const { flight, rocket } = this;
    if (flight && flight.t < 0.62) {
      return { x: this.width * (flight.to > flight.from ? 0.78 : 0.22), y: this.height * 0.42 };
    }
    const { words } = this.pages[this.current];
    const r = this.rectOf(words[this.word]);
    const rx = r.width / 2 + 26;
    const ry = r.height / 2 + 17;
    const arrived = Math.hypot((rocket.x - r.x) / (rx + 50), (rocket.y - r.y) / (ry + 50)) < 1;
    if (arrived || this.lap > 0) this.lap += dt * Math.min(0.62, 400 / (Math.PI * (rx + ry)));
    const angle = Math.PI + this.lap * TAU;
    this.mark(this.word + this.lap);
    if (this.lap >= 1.08) {
      this.lap = 0;
      this.word = (this.word + 1) % words.length;
      if (this.word === 0) this.mark(0);
    }
    return {
      x: r.x + Math.cos(angle) * rx,
      y: clamp(r.y + Math.sin(angle) * ry, HEADER_CLEARANCE, this.height - NAV_CLEARANCE),
    };
  }

  private steer(dt: number) {
    const { rocket } = this;
    const target = this.target(dt);
    const steps = 4;
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      rocket.vx += ((target.x - rocket.x) * 95 - rocket.vx * 15) * h;
      rocket.vy += ((target.y - rocket.y) * 95 - rocket.vy * 15) * h;
      const slow = Math.min(1, 1500 / (Math.hypot(rocket.vx, rocket.vy) || 1));
      rocket.vx *= slow;
      rocket.vy *= slow;
      rocket.x += rocket.vx * h;
      rocket.y += rocket.vy * h;
    }
    const headingX = rocket.vx + this.scrollSpeed * 0.6;
    if (Math.hypot(headingX, rocket.vy) > 30) {
      const turn = Math.atan2(rocket.vy, headingX) - rocket.angle;
      rocket.angle += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 14);
    }
    // Trail points stay fixed to the page, so they stretch out during a flight.
    for (const point of this.trail) point.age += dt;
    this.trail = this.trail.filter((point) => point.age < TRAIL_SECONDS);
    this.trail.push({
      x: rocket.x - Math.cos(rocket.angle) * 17 + this.lastScroll,
      y: rocket.y - Math.sin(rocket.angle) * 17,
      age: 0,
    });
  }

  // ---- Drawing ----

  private drawSky() {
    const g = this.o.sky.getContext('2d');
    if (!g) return;
    const { width: w, height: h } = this;
    const scroll = this.o.scroller.scrollLeft;
    g.clearRect(0, 0, w, h);

    g.lineCap = 'round';
    g.strokeStyle = COLORS.star;
    const span = w + 300;
    for (const star of this.stars) {
      const x = ((((star.x * span - scroll * star.depth) % span) + span) % span) - 150;
      const y = star.y * h;
      g.globalAlpha = 0.25 + star.depth;
      g.lineWidth = star.size;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + this.scrollSpeed * star.depth * 0.05 + 0.01, y);
      g.stroke();
    }
    g.globalAlpha = 1;

    const size = Math.max(w, 700);
    this.drawPlanet(g, w * 0.5 - scroll * 0.55, h + size * 1.02, size * 1.16, '#222b38');
    const toEnd = (this.pages.length - 1) * w - scroll;
    this.drawPlanet(g, w * 0.86 + toEnd * 0.55, h * 0.56, Math.min(w * 0.3, h * 0.42), '#39424f');

    g.strokeStyle = COLORS.route;
    g.lineWidth = 1.5;
    g.setLineDash([2, 10]);
    g.beginPath();
    for (let x = -20; x <= w + 20; x += 20) {
      g.lineTo(x, h * 0.5 + Math.sin((x + scroll * 0.8) / (w * 0.42) + 2.2) * h * 0.33);
    }
    g.stroke();
    g.setLineDash([]);
  }

  private drawPlanet(g: CanvasRenderingContext2D, x: number, y: number, r: number, light: string) {
    if (x + r < 0 || x - r > this.width) return;
    const fill = g.createRadialGradient(x - r * 0.35, y - r * 0.8, r * 0.1, x, y, r);
    fill.addColorStop(0, light);
    fill.addColorStop(1, '#0f1216');
    g.fillStyle = fill;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
    g.strokeStyle = COLORS.rim;
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(x, y, r, Math.PI * 1.02, Math.PI * 1.75);
    g.stroke();
  }

  private drawShip() {
    const g = this.o.ship.getContext('2d');
    if (!g) return;
    const { rocket, trail } = this;
    const scroll = this.o.scroller.scrollLeft;
    g.clearRect(0, 0, this.width, this.height);

    for (let i = 1; i < trail.length; i++) {
      const fresh = 1 - trail[i].age / TRAIL_SECONDS;
      g.globalAlpha = fresh ** 2 * 0.8;
      g.strokeStyle = fresh > 0.8 ? COLORS.exhaustFresh : COLORS.exhaust;
      g.lineWidth = 0.5 + fresh * 4.5;
      g.beginPath();
      g.moveTo(trail[i - 1].x - scroll, trail[i - 1].y);
      g.lineTo(trail[i].x - scroll, trail[i].y);
      g.stroke();
    }
    g.globalAlpha = 1;

    const shape = (color: string, path: string, outline = false) => {
      const p = new Path2D(path);
      if (outline) g.stroke(p);
      g.fillStyle = color;
      g.fill(p);
    };
    g.save();
    g.translate(rocket.x, rocket.y);
    g.rotate(rocket.angle);
    g.scale(0.88, 0.88);
    g.strokeStyle = COLORS.bg;
    g.lineWidth = 2;
    g.lineJoin = 'round';
    if (this.moving) {
      const flame = 11 + Math.random() * 7;
      shape(COLORS.exhaust, `M-15 -4 Q${-18 - flame} 0 -15 4 Z`);
      shape(COLORS.exhaustCore, `M-15 -2 Q${-16 - flame / 2} 0 -15 2 Z`);
    }
    shape('#8d99a8', 'M-2 -5 L-19 -14 L-14 -4 L-14 4 L-19 14 L-2 5 Z', true); // fins
    shape('#f4f7fa', 'M24 0 Q12 -8 -15 -5.5 L-15 5.5 Q12 8 24 0 Z', true); // body
    shape('#c3ccd7', 'M24 0 Q12 8 -15 5.5 L-15 1.5 Z'); // shaded side
    shape('#24508f', 'M4 0 A3 3 0 1 0 10 0 A3 3 0 1 0 4 0 Z'); // window
    g.restore();
  }
}

// Drives everything that moves: sideways paging, the flight forward through the
// projects, the rocket that circles key words once and parks, the starfield, the route at the
// bottom, the self-typing code and the launch that opens a visit. It reads the server-rendered
// page through data attributes and never adds content of its own, so the site
// stays readable without JavaScript.

interface Options {
  root: HTMLElement;
  scroller: HTMLElement;
  sky: HTMLCanvasElement;
  ship: HTMLCanvasElement;
  route: HTMLElement;
  onPage: (index: number) => void;
  onMotion: (moving: boolean) => void;
}

/** A place the rocket can stop: a whole page, or one project inside the projects page. */
interface Stop {
  /** The element that scrolls vertically when its content is tall. */
  el: HTMLElement;
  /** Which sideways page it is on. */
  page: number;
  /** Which project it is, or -1 for an ordinary page. */
  layer: number;
  words: HTMLElement[];
  lines: HTMLElement[];
  caret: HTMLElement | null;
}

const FLIGHT_SECONDS = 1.05;
const EXTRA_PROJECT_SECONDS = 0.3; // for each further project passed in one flight
const TRAIL_SECONDS = 0.75;
const TYPE_SPEED = 150; // characters per second
const STAR_COUNT = 260;
const STREAK_COUNT = 110;
const SWIPE_DISTANCE = 45;
// The launch, in seconds from the start.
const LIFT_OFF = 0.7;
const CRUISE = 1.3;
const ARRIVE = 2.3; // the page appears and the rocket is let go
const SETTLED = 3.2;
const CLIMB_SPEED = 3600; // pixels per second at its fastest
const REPEAT_RATE = 1.55; // how much faster it plays once seen: the page appears after 1.5 seconds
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
/** 0 before `from`, 1 after `to`, smooth in between. */
const ramp = (value: number, from: number, to: number) => {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
};

export class FlightEngine {
  private readonly pages: HTMLElement[];
  private readonly stops: Stop[];
  private readonly layers: HTMLElement[];
  private readonly planets: { size: number; tint: string }[];
  private readonly projectPage: number;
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
  private flight: { stop: number; from: number; to: number; fromDepth: number; toDepth: number; t: number } | null =
    null;
  private depth = 0; // how far through the projects we are: 1.5 is between the second and third
  private depthSpeed = 0;
  private warp = 0; // total depth travelled, which moves the streaks
  private landedAt = 0;
  private lastScroll = 0;
  private scrollSpeed = 0;

  private rocket = { x: 60, y: 500, vx: 300, vy: -200, angle: -0.6 };
  private trail: { x: number; y: number; age: number }[] = [];
  private word = 0;
  private lap = 0; // how far round the current word, 0 to 1
  private finished = false; // every key word here has been circled, so all stay highlighted
  private parked = false;
  private landed = false; // parked and still, engine off
  private typed = 0;

  /** Seconds since the launch began, or null when there is none. */
  private launch: number | null = null;
  private launchRate = 1;
  private climb = 0; // how far up the launch has gone, which moves the stars
  private climbSpeed = 0;
  private planetDrop = 0; // how far the planet has sunk below its usual place
  private shipSize = 1;

  private wheel = { sum: 0, at: 0, size: 0, heldAt: 0 };

  constructor(private readonly o: Options) {
    this.pages = [...o.scroller.querySelectorAll<HTMLElement>('[data-page]')];
    this.stops = this.pages.flatMap((pageEl, page) => {
      const layers = [...pageEl.querySelectorAll<HTMLElement>('[data-layer]')];
      return (layers.length ? layers : [pageEl]).map((el, i) => ({
        el,
        page,
        layer: layers.length ? i : -1,
        words: [...el.querySelectorAll<HTMLElement>('[data-word]')],
        lines: [...el.querySelectorAll<HTMLElement>('[data-line]')],
        caret: el.querySelector<HTMLElement>('[data-caret]'),
      }));
    });
    const projects = this.stops.filter((stop) => stop.layer >= 0);
    this.layers = projects.map((stop) => stop.el);
    this.projectPage = projects[0]?.page ?? -1;
    const longest = Math.max(1, ...this.layers.map((el) => Number(el.dataset.months)));
    this.planets = this.layers.map((el) => ({
      size: 0.42 + 0.36 * Math.sqrt(Number(el.dataset.months) / longest),
      tint: el.dataset.tint ?? '#222b38',
    }));

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.moving = !reduced.matches;
    this.fit();
    // A link such as /#skills opens on that stop.
    const linked = this.stopFor(window.location.hash);
    const scrolled = Math.round(o.scroller.scrollLeft / this.width);
    const first = linked >= 0 ? linked : Math.max(0, this.stops.findIndex((stop) => stop.page === scrolled));
    o.root.dataset.ready = '';
    if (this.projectPage >= 0) this.pages[this.projectPage].scrollTop = 0;
    o.scroller.scrollLeft = this.stops[first].page * this.width;
    this.lastScroll = o.scroller.scrollLeft;
    this.enter(first, false);
    // Set before the first paint by the script in app/page.tsx.
    if ('launch' in document.documentElement.dataset) {
      this.launchRate = document.documentElement.dataset.launch === 'short' ? REPEAT_RATE : 1;
      if (this.moving && first === 0) this.launch = 0;
      else this.reveal();
    }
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
    delete this.o.root.dataset.ready;
    for (const layer of this.layers) layer.removeAttribute('style');
  }

  step(by: number) {
    this.goTo((this.flight?.stop ?? this.current) + by);
  }

  goTo(index: number) {
    const stop = clamp(index, 0, this.stops.length - 1);
    const target = this.stops[stop];
    const { scroller } = this.o;
    const to = target.page * this.width;
    const sameSpot = Math.abs(to - scroller.scrollLeft) < 2;
    if (!this.flight && stop === this.current && sameSpot) return;
    if (stop !== this.current) target.el.scrollTop = 0;
    if (target.layer >= 0 && !sameSpot && this.stops[this.current].page !== target.page) {
      this.setDepth(target.layer); // arriving from the side, so show that project at once
    }
    if (!this.moving) {
      scroller.scrollLeft = to;
      this.enter(stop);
      return;
    }
    scroller.style.scrollSnapType = 'none';
    this.flight = {
      stop,
      from: scroller.scrollLeft,
      to,
      fromDepth: this.depth,
      toDepth: target.layer >= 0 ? target.layer : this.depth,
      t: 0,
    };
  }

  setMotion(moving: boolean) {
    this.moving = moving;
    this.o.onMotion(moving);
    if (moving) {
      this.restartWords();
      return;
    }
    if (this.flight) {
      const { stop, to } = this.flight;
      this.land();
      this.o.scroller.scrollLeft = to;
      this.enter(stop);
    }
    this.showStill();
  }

  // ---- Input ----

  private listen(reduced: MediaQueryList) {
    const { root, scroller } = this.o;
    const { signal } = this.events;

    // Anything the visitor does during the launch skips it, and does nothing else.
    for (const type of ['click', 'keydown', 'wheel']) {
      window.addEventListener(
        type,
        (e) => {
          if (this.launch === null || this.launch >= ARRIVE) return;
          e.preventDefault();
          e.stopImmediatePropagation();
          this.endLaunch();
        },
        { signal, capture: true, passive: false },
      );
    }

    reduced.addEventListener('change', () => this.setMotion(!reduced.matches), { signal });

    root.addEventListener(
      'click',
      (e) => {
        if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        const hash = (e.target as Element).closest('a')?.getAttribute('href');
        const index = this.stopFor(hash);
        if (index < 0) return;
        e.preventDefault();
        this.goTo(index);
      },
      { signal },
    );

    window.addEventListener(
      'hashchange',
      () => {
        const index = this.stopFor(window.location.hash);
        if (index >= 0) this.goTo(index);
      },
      { signal },
    );

    // On the window, so the keys work before anything on the page has focus.
    window.addEventListener(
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

    // Covers swipes between pages, keyboard focus and anything else that scrolls natively.
    scroller.addEventListener(
      'scroll',
      () => {
        this.updateRoute();
        if (this.flight) return;
        const page = Math.round(scroller.scrollLeft / this.width);
        if (page === this.stops[this.current].page) return;
        // Coming back from the right lands on the last project, from the left on the first.
        const onPage = (stop: Stop) => stop.page === page;
        const index = page > this.stops[this.current].page ? this.stops.findIndex(onPage) : this.stops.findLastIndex(onPage);
        if (index >= 0) this.enter(index);
      },
      { signal },
    );

    // Swipes on a project move through the projects instead of scrolling sideways.
    const projects = this.pages[this.projectPage];
    let touch: { x: number; y: number } | null = null;
    projects?.addEventListener(
      'touchstart',
      (e) => {
        touch = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
      },
      { signal, passive: true },
    );
    projects?.addEventListener(
      'touchend',
      (e) => {
        if (!touch || this.flight) return;
        const dx = e.changedTouches[0].clientX - touch.x;
        const dy = e.changedTouches[0].clientY - touch.y;
        touch = null;
        if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy) * 1.5) this.step(-Math.sign(dx));
      },
      { signal },
    );

    this.stops.forEach((stop, s) =>
      stop.words.forEach((el, i) =>
        el.addEventListener(
          'pointerenter',
          () => {
            if (!this.moving || this.current !== s) return;
            this.word = i;
            this.lap = 0;
            this.parked = false;
          },
          { signal },
        ),
      ),
    );
  }

  /** One wheel turn scrolls a tall page to its end first, then flies on one stop. */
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

    const { el } = this.stops[this.current];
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

  // ---- Stops ----

  private stopFor(hash: string | null | undefined) {
    if (!hash?.startsWith('#')) return -1;
    if (hash === `#${this.pages[this.projectPage]?.id}`) return this.stops.findIndex((stop) => stop.layer === 0);
    return this.stops.findIndex((stop) => `#${stop.el.id}` === hash);
  }

  /** Places every project in depth: later ones are far away, earlier ones have flown past. */
  private setDepth(depth: number) {
    this.depth = depth;
    this.layers.forEach((el, i) => {
      const ahead = i - depth;
      const visible = Math.abs(ahead) < 0.98;
      el.style.visibility = visible ? 'visible' : 'hidden';
      if (!visible) return;
      const past = Math.max(0, -ahead);
      const scale = ahead > 0 ? 1 / (1 + ahead * 5) : 1 + past * 3;
      el.style.transform = ahead ? `scale(${scale})` : '';
      el.style.opacity = `${ahead > 0 ? (1 - ahead) ** 1.6 : clamp(1 - past * 2.2, 0, 1)}`;
    });
  }

  /** Moves the small rocket along the route at the bottom. */
  private updateRoute() {
    const last = this.pages.length - 1;
    const place = clamp(this.o.scroller.scrollLeft / this.width, 0, last);
    const stopAt = (page: number) =>
      this.stops.findIndex((stop) => stop.page === page) + (page === this.projectPage ? this.depth : 0);
    const page = Math.floor(place);
    const from = stopAt(page);
    const at = from + (stopAt(Math.min(page + 1, last)) - from) * (place - page);
    this.o.route.style.setProperty('--at', `${at / (this.stops.length - 1)}`);
    const back = this.flight && (this.flight.to < this.flight.from || this.flight.toDepth < this.flight.fromDepth);
    this.o.route.toggleAttribute('data-back', !!back);
  }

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
    const stop = this.flight?.stop ?? this.current;
    if (this.flight) this.land();
    this.fit();
    this.o.scroller.scrollLeft = this.stops[stop].page * this.width;
    this.lastScroll = this.o.scroller.scrollLeft;
    this.setDepth(this.stops[stop].layer >= 0 ? this.stops[stop].layer : this.depth);
    if (stop !== this.current) this.enter(stop);
    this.updateRoute();
    if (!this.moving) this.showStill();
  }

  private enter(index: number, updateUrl = true) {
    this.current = index;
    this.restartWords();
    this.typed = 0;
    const { el, page, layer } = this.stops[index];
    if (!this.flight) {
      // Away from the projects, wait at the end we would come back to.
      this.setDepth(layer >= 0 ? layer : page < this.projectPage ? 0 : Math.max(0, this.layers.length - 1));
      this.updateRoute();
    }
    this.o.onPage(index);
    if (updateUrl) window.history.replaceState(null, '', `#${el.id}`);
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

  private restartWords() {
    this.word = 0;
    this.lap = 0;
    this.finished = false;
    this.parked = false;
  }

  /** Highlights every word before `upTo`, and part of the one it falls within. */
  private mark(upTo: number) {
    this.stops[this.current].words.forEach((el, i) => {
      el.style.setProperty('--marked', `${this.finished ? 100 : clamp(upTo - i, 0, 1) * 100}%`);
    });
  }

  private type(dt: number) {
    const { lines, caret } = this.stops[this.current];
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
    const blink = left > 0 && Math.floor(this.typed / 82) % 2;
    caret.style.opacity = blink ? '0' : '0.85';
  }

  /** Paused or reduced motion: everything finished, rocket parked by the first word. */
  private showStill() {
    this.mark(Infinity);
    this.typed = 1e6;
    this.type(0);
    const r = this.rectOf(this.stops[this.current].words[0]);
    this.rocket = { x: r.x + r.width / 2 + 20, y: r.y - r.height / 2 - 16, vx: 0, vy: 0, angle: -0.7 };
    this.trail = [];
    this.scrollSpeed = 0;
    this.depthSpeed = 0;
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

    if (this.launch !== null) this.flyUp(dt * this.launchRate);
    if (this.launch === null || this.launch >= ARRIVE) {
      this.moveScroll(dt);
      if (!this.flight || this.flight.t > 0.6) this.type(dt);
      this.steer(dt);
    }
    this.drawSky();
    this.drawShip();
  };

  // ---- Launch ----

  /** Lift-off from the planet, a rush through the stars, then slowing down into the page. */
  private flyUp(dt: number) {
    const t = (this.launch = (this.launch ?? 0) + dt);
    if (t >= SETTLED) {
      this.endLaunch();
      return;
    }
    const { width: w, height: h, rocket } = this;
    const rush = ramp(t, LIFT_OFF, 1.7) * (1 - ramp(t, 1.9, SETTLED));
    this.climbSpeed = CLIMB_SPEED * rush;
    this.climb += this.climbSpeed * dt;
    // One planet falls away, and the one on the page rises to meet us.
    this.planetDrop = t < 1.9 ? h * 1.1 * ramp(t, LIFT_OFF, 1.7) : h * 1.1 * (1 - ramp(t, 1.9, SETTLED));
    this.shipSize = 1 + 1.3 * (1 - ramp(t, CRUISE, SETTLED));
    if (t >= ARRIVE) {
      this.reveal();
      return;
    }

    // Standing on the horizon, then up to the middle of the screen, shaking while it burns.
    const ground = h - Math.max(w, 700) * 0.14 - 34;
    const shake = Math.min(1, t / LIFT_OFF) * (1 - ramp(t, 1.7, ARRIVE)) * 2.2;
    const y = ground + (h * 0.42 - ground) * ramp(t, LIFT_OFF, CRUISE + 0.2);
    rocket.x = w / 2 + (Math.random() - 0.5) * shake;
    rocket.y = y + (Math.random() - 0.5) * shake;
    rocket.angle = -Math.PI / 2;
    rocket.vx = 0;
    rocket.vy = -500;
    this.trail = [];
  }

  /** Lets the page fade in. */
  private reveal() {
    delete document.documentElement.dataset.launch;
  }

  private endLaunch() {
    this.launch = null;
    this.climb = 0;
    this.climbSpeed = 0;
    this.planetDrop = 0;
    this.shipSize = 1;
    this.reveal();
  }

  private moveScroll(dt: number) {
    const { scroller } = this.o;
    const { flight } = this;
    const depthBefore = this.depth;
    if (flight) {
      const passed = flight.from === flight.to ? Math.abs(flight.toDepth - flight.fromDepth) : 1;
      const seconds = FLIGHT_SECONDS + EXTRA_PROJECT_SECONDS * Math.max(0, passed - 1);
      flight.t = Math.min(1, flight.t + dt / seconds);
      const t = flight.t;
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      scroller.scrollLeft = flight.from + (flight.to - flight.from) * eased;
      if (flight.toDepth !== flight.fromDepth) {
        this.setDepth(flight.fromDepth + (flight.toDepth - flight.fromDepth) * eased);
      }
      if (t >= 0.5 && this.current !== flight.stop) this.enter(flight.stop);
      if (t >= 1) {
        this.land();
        const { layer } = this.stops[flight.stop];
        if (layer < 0) this.setDepth(this.stops[flight.stop].page < this.projectPage ? 0 : Math.max(0, this.layers.length - 1));
      }
      this.updateRoute();
    }
    const travelled = flight ? this.depth - depthBefore : 0;
    if (flight && flight.toDepth !== flight.fromDepth) this.warp += travelled;
    const speed = flight && flight.toDepth !== flight.fromDepth ? travelled / dt : 0;
    this.depthSpeed += (speed - this.depthSpeed) * 0.25;
    const scroll = scroller.scrollLeft;
    this.scrollSpeed += ((scroll - this.lastScroll) / dt - this.scrollSpeed) * 0.25;
    this.lastScroll = scroll;
  }

  /** Where the rocket wants to be: ahead during a flight, otherwise orbiting a word. */
  private target(dt: number) {
    const { flight, rocket } = this;
    if (flight && flight.t < 0.62) {
      if (flight.from === flight.to) return { x: this.width * 0.5, y: this.height * 0.46 };
      return { x: this.width * (flight.to > flight.from ? 0.78 : 0.22), y: this.height * 0.42 };
    }
    if (this.parked) return this.parkingSpot();
    const { words } = this.stops[this.current];
    const r = this.rectOf(words[this.word]);
    const rx = r.width / 2 + 26;
    const ry = r.height / 2 + 17;
    const arrived = Math.hypot((rocket.x - r.x) / (rx + 50), (rocket.y - r.y) / (ry + 50)) < 1;
    if (arrived || this.lap > 0) this.lap += dt * Math.min(0.62, 400 / (Math.PI * (rx + ry)));
    const angle = Math.PI + this.lap * TAU;
    this.mark(this.word + this.lap);
    if (this.lap >= 1.08) {
      this.lap = 0;
      // After the last word, or a pointed-at word later on, go and park.
      if (this.finished || this.word === words.length - 1) {
        this.finished = true;
        this.parked = true;
        this.mark(Infinity);
      } else {
        this.word += 1;
      }
    }
    return {
      x: r.x + Math.cos(angle) * rx,
      y: clamp(r.y + Math.sin(angle) * ry, HEADER_CLEARANCE, this.height - NAV_CLEARANCE),
    };
  }

  /** On top of the code panel, or beside the end of the content when there is no panel. */
  private parkingSpot() {
    const { el } = this.stops[this.current];
    const panel = el.querySelector('figure');
    const onPanel = !!panel && panel.offsetHeight > 0;
    const r = this.rectOf(onPanel ? panel : (el.firstElementChild as HTMLElement));
    const x = r.x + r.width / 2 - 44;
    const y = onPanel ? r.y - r.height / 2 - 13 : r.y + r.height / 2 - 8;
    // When its spot is scrolled out of view, wait off screen rather than on top of the text.
    if (y < 56) return { x, y: -60 };
    if (y > this.height - NAV_CLEARANCE) return { x, y: this.height + 60 };
    return { x, y };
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
    const flying = Math.hypot(headingX, rocket.vy) > 30;
    this.landed = this.parked && !flying && Math.hypot(target.x - rocket.x, target.y - rocket.y) < 6;
    if (flying || this.landed) {
      const turn = (this.landed ? 0 : Math.atan2(rocket.vy, headingX)) - rocket.angle;
      rocket.angle += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * (this.landed ? 6 : 14));
    }
    // Trail points stay fixed to the page, so they stretch out during a flight.
    for (const point of this.trail) point.age += dt;
    this.trail = this.trail.filter((point) => point.age < TRAIL_SECONDS);
    if (this.landed) return;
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
      const y = (star.y * h + this.climb * star.depth) % h;
      g.globalAlpha = 0.25 + star.depth;
      g.lineWidth = star.size;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + this.scrollSpeed * star.depth * 0.05 + 0.01, y - this.climbSpeed * star.depth * 0.06);
      g.stroke();
    }
    g.globalAlpha = 1;

    this.drawStreaks(g);
    this.drawProjectPlanets(g, scroll);

    const size = Math.max(w, 700);
    this.drawPlanet(g, w * 0.5 - scroll * 0.55, h + size * 1.02 + this.planetDrop, size * 1.16, '#222b38');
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

  /** Light rushing outwards while flying forward through the projects. */
  private drawStreaks(g: CanvasRenderingContext2D) {
    const speed = Math.abs(this.depthSpeed);
    if (speed < 0.05) return;
    const { width: w, height: h } = this;
    const reach = Math.hypot(w, h) * 0.65;
    g.lineWidth = 1.6;
    for (let i = 0; i < STREAK_COUNT; i++) {
      const angle = i * 2.39996;
      const along = (((i * 0.7549 + this.warp * 1.4) % 1) + 1) % 1;
      const near = along ** 2 * reach + 30;
      const far = near + along * speed * 60;
      g.globalAlpha = Math.min(0.75, speed * 0.4) * along;
      g.beginPath();
      g.moveTo(w / 2 + Math.cos(angle) * near, h * 0.42 + Math.sin(angle) * near);
      g.lineTo(w / 2 + Math.cos(angle) * far, h * 0.42 + Math.sin(angle) * far);
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  /** One planet per project: the current one is close, the next ones wait in the distance. */
  private drawProjectPlanets(g: CanvasRenderingContext2D, scroll: number) {
    const { width: w, height: h } = this;
    const offset = this.projectPage * w - scroll;
    if (this.projectPage < 0 || Math.abs(offset) >= w) return;
    for (let i = this.planets.length - 1; i >= 0; i--) {
      const { size, tint } = this.planets[i];
      const ahead = i - this.depth;
      if (ahead < -0.7) continue;
      const scale = ahead > 0 ? 1 / (1 + ahead * 6) : 1 - ahead * 6;
      const from = { x: w * (0.5 + 0.055 * Math.max(0, ahead)), y: h * 0.17 };
      const home = { x: w * (i % 2 ? 0.26 : 0.76), y: h * 0.62 };
      g.globalAlpha = clamp(1 + ahead / 0.7, 0, 1);
      this.drawPlanet(
        g,
        offset + from.x + (home.x - from.x) * scale,
        from.y + (home.y - from.y) * scale,
        Math.min(w, h) * size * scale,
        tint,
      );
    }
    g.globalAlpha = 1;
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

  /** The long flame of the launch, from white hot at the engine to nothing far below. */
  private drawPlume(g: CanvasRenderingContext2D) {
    const { x, y } = this.rocket;
    const top = y + 14 * this.shipSize;
    const length = 26 * this.shipSize * ramp(this.launch ?? 0, 0.2, LIFT_OFF) + this.climbSpeed * 0.11;
    if (length < 1) return;
    const fade = g.createLinearGradient(0, top, 0, top + length);
    fade.addColorStop(0, COLORS.exhaustCore);
    fade.addColorStop(0.12, COLORS.exhaustFresh);
    fade.addColorStop(0.35, COLORS.exhaust);
    fade.addColorStop(1, 'rgba(255, 138, 92, 0)');
    const wide = (5 + Math.random() * 0.8) * this.shipSize;
    g.fillStyle = fade;
    g.beginPath();
    g.moveTo(x - wide, top);
    g.quadraticCurveTo(x - wide * 1.5, top + length * 0.3, x, top + length);
    g.quadraticCurveTo(x + wide * 1.5, top + length * 0.3, x + wide, top);
    g.fill();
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
      g.lineWidth = (0.5 + fresh * 4.5) * this.shipSize;
      g.beginPath();
      g.moveTo(trail[i - 1].x - scroll, trail[i - 1].y);
      g.lineTo(trail[i].x - scroll, trail[i].y);
      g.stroke();
    }
    g.globalAlpha = 1;

    if (this.launch !== null && this.launch < ARRIVE) this.drawPlume(g);

    const shape = (color: string, path: string, outline = false) => {
      const p = new Path2D(path);
      if (outline) g.stroke(p);
      g.fillStyle = color;
      g.fill(p);
    };
    g.save();
    g.translate(rocket.x, rocket.y);
    g.rotate(rocket.angle);
    g.scale(0.88 * this.shipSize, 0.88 * this.shipSize);
    g.strokeStyle = COLORS.bg;
    g.lineWidth = 2;
    g.lineJoin = 'round';
    if (this.moving && !this.landed && !(this.launch !== null && this.launch < LIFT_OFF * 0.35)) {
      const flame = (11 + Math.random() * 7) * (1 + Math.min(1, this.climbSpeed / 1200));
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

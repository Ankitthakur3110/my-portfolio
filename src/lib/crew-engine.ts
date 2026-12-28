// Moves the eight cursors. On the first screen each flies in and drags a selection box over
// the thing it built. Further down, they build each block as it scrolls into view. The page is complete and readable without any of this.

import { CrewGlobe } from './crew-globe';
import { CrewName } from './crew-name';
import { CrewSwarm } from './crew-swarm';
import { CrewZoom } from './crew-zoom';

interface Worker {
  skill: string;
  part: HTMLElement;
  box: HTMLElement;
  cursor: HTMLElement;
  tag: HTMLElement;
  x: number;
  y: number;
  job: Job | null;
}

/**
 * intro: building the first screen.
 * build: revealing a block further down.
 * Either way the cursor fades away where it finished.
 */
type Kind = 'intro' | 'build';

interface Job {
  kind: Kind;
  part: HTMLElement;
  start: number;
  fromX: number;
  fromY: number;
  speed: number;
  /** When it started to leave. */
  leaving: number | null;
  /** How much of the box is drawn, 0 to 1. */
  drawn: number;
}

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const FLY = 0.7;
const DRAG = 0.6;
const REST = 0.6;
const LEAVE = 0.6;
const STAGGER = 0.25;
const BUILD_SPEED = 1.5;
const SMALL = 860; // same width as the stylesheet's breakpoint
const PADDING = 6; // between the work and its selection box
const NARROWEST = 62;
const WIDEST = 125;
const TITLE_WIDTH = 108; // where section titles end up

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const seconds = () => performance.now() / 1000;

export class CrewEngine {
  private readonly workers: Worker[];
  private readonly name: HTMLElement;
  private readonly blocks: HTMLElement[];
  private readonly words: HTMLElement[];
  private readonly events = new AbortController();
  private readonly resize: ResizeObserver;
  private readonly arrivals: IntersectionObserver;
  private readonly current: IntersectionObserver;
  private readonly globe: CrewGlobe;
  private readonly letters: CrewName | null;
  private swarm: CrewSwarm | null = null;
  private paused = false;
  private readonly zoom: CrewZoom | null;
  private readonly still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private frame = 0;
  private stretch = 100; // the font width at which the name fills the page
  private destroyed = false;
  /** While the entrance is playing the page is scaled down, so nothing below counts as in view. */
  waiting = true;

  constructor(private readonly root: HTMLElement) {
    const all = (selector: string) => [...root.querySelectorAll<HTMLElement>(selector)];
    this.name = all('[data-part="name"]')[0];
    this.words = all('[data-word]');
    this.workers = all('[data-worker]').map((layer) => ({
      skill: layer.dataset.skill ?? '',
      part: all(`[data-part="${layer.dataset.target}"]`)[0],
      box: layer.querySelector<HTMLElement>('[data-box]')!,
      cursor: layer.querySelector<HTMLElement>('[data-cursor]')!,
      tag: layer.querySelector<HTMLElement>('[data-tag]')!,
      x: 0,
      y: 0,
      job: null,
    }));

    // Blocks already on screen stay as they are; the rest wait for a cursor.
    this.blocks = this.still
      ? []
      : all('[data-build]').filter((block) => block.getBoundingClientRect().top > window.innerHeight * 0.9);
    this.arrivals = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && this.build(entry.target as HTMLElement)),
      { rootMargin: '0px 0px -12% 0px' },
    );
    for (const block of this.blocks) {
      block.style.opacity = '0';
      this.arrivals.observe(block);
    }

    this.current = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          const link = root.querySelector(`header a[href="#${entry.target.id}"]`);
          if (entry.isIntersecting) link?.setAttribute('aria-current', 'true');
          else link?.removeAttribute('aria-current');
        }),
      { rootMargin: '-45% 0px -54% 0px' },
    );
    all('main > section[id]').forEach((section) => this.current.observe(section));

    const palette = () => this.workers.map((worker) => getComputedStyle(worker.cursor).color);
    this.globe = new CrewGlobe(root.querySelector<HTMLCanvasElement>('[data-globe]')!, palette, this.still);
    // Before the blocks are sorted into seen and unseen, since it changes the page's length.
    this.zoom = this.still ? null : new CrewZoom(all('[data-track]')[0]);

    this.letters = this.still
      ? null
      : new CrewName(
          this.name,
          () => this.stretch,
          () => !this.waiting && !this.workers.some(({ job }) => job?.kind === 'intro' && job.part === this.name),
        );

    this.listen();
    this.light();
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(this.name.parentElement!);
    // Wait for the font, or the name would be measured in the fallback.
    document.fonts.ready.then(() => {
      if (this.destroyed) return;
      this.fit();
      if (this.still) return;
      // The shapes are traced from text, so they need the font too.
      this.swarm = new CrewSwarm(root.querySelector<HTMLCanvasElement>('[data-swarm]')!, palette, all('[data-shape]'), all('[data-quiet]'));
      this.swarm.setPaused(this.paused);
    });
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.frame);
    this.events.abort();
    this.resize.disconnect();
    this.arrivals.disconnect();
    this.current.disconnect();
    this.globe.destroy();
    this.letters?.destroy();
    this.swarm?.destroy();
    this.zoom?.destroy();
    this.blocks.forEach((block) => this.reveal(block));
  }

  /** After a change of theme. */
  recolor() {
    this.swarm?.recolor();
    this.globe.wake();
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    this.swarm?.setPaused(paused);
    this.globe.setPaused(paused);
  }

  /** Clears the stage for the entrance. */
  prepare() {
    this.waiting = true;
    window.scrollTo({ top: 0, behavior: 'instant' });
    this.workers.forEach((worker) => {
      this.drop(worker);
      worker.job = null;
      worker.cursor.style.opacity = '0';
      worker.box.style.opacity = '0';
    });
    if (!this.still) this.setStretch(NARROWEST);
  }

  /** The crew builds the first screen, one after another. */
  play() {
    this.waiting = false;
    if (this.still || this.destroyed) return;
    if (window.scrollY > window.innerHeight / 2) {
      this.setStretch(this.stretch);
      return;
    }
    this.setStretch(NARROWEST);
    // On small screens the crew would cover the text, so only the name gets built.
    const small = this.root.clientWidth <= SMALL;
    this.workers
      .filter((worker) => !small || worker.part === this.name)
      .forEach((worker, i) => this.send(worker, 'intro', worker.part, 1, i * STAGGER));
  }

  private listen() {
    const { signal } = this.events;
    window.addEventListener('scroll', () => this.light(), { signal, passive: true });
    window.addEventListener('resize', () => this.wake(), { signal });
    // Tabbing ahead of the crew must never land on something invisible.
    this.root.addEventListener(
      'focusin',
      (e) => {
        const block = (e.target as Element).closest<HTMLElement>('[data-build]');
        if (block) this.reveal(block);
      },
      { signal },
    );
  }

  // ---- Jobs ----

  private send(worker: Worker, kind: Kind, part: HTMLElement, speed: number, delay = 0) {
    this.drop(worker);
    const from = this.startingPoint(worker);
    worker.x = from.x;
    worker.y = from.y;
    worker.job = { kind, part, start: seconds() + delay, fromX: from.x, fromY: from.y, speed, leaving: null, drawn: 0 };
    this.wake();
  }

  /** Leaves a job before it is finished, without leaving its work half done. */
  private drop(worker: Worker) {
    const { job } = worker;
    if (!job) return;
    if (job.kind === 'build') this.reveal(job.part);
    job.part.style.translate = '';
  }

  private startingPoint(worker: Worker) {
    if (worker.job) return { x: worker.x, y: worker.y };
    const top = -this.root.getBoundingClientRect().top;
    const visible = worker.y > top - 100 && worker.y < top + window.innerHeight + 100 && worker.x > 0;
    if (visible) return { x: worker.x, y: worker.y };
    // Otherwise fly in from the nearest side, spread down the screen.
    const i = this.workers.indexOf(worker);
    return { x: i % 2 ? this.root.clientWidth + 40 : -60, y: top + window.innerHeight * (0.2 + 0.08 * i) };
  }

  private build(block: HTMLElement) {
    if (this.waiting) return;
    this.arrivals.unobserve(block);
    if (block.style.opacity !== '0') return;
    const free = (worker: Worker) => !worker.job || worker.job.leaving !== null;
    const worker = this.workers.find((w) => w.skill === block.dataset.by && free(w)) ?? this.workers.find(free);
    if (worker) this.send(worker, 'build', block, BUILD_SPEED);
    else this.reveal(block);
  }

  private reveal(block: HTMLElement) {
    block.style.opacity = '';
    block.style.clipPath = '';
    if ('stretch' in block.dataset) block.style.fontStretch = `${TITLE_WIDTH}%`;
  }

  private recall(worker: Worker) {
    const { job } = worker;
    if (!job || job.leaving !== null) return;
    if (job.kind === 'build') this.reveal(job.part);
    job.leaving = seconds();
    job.fromX = worker.x;
    job.fromY = worker.y;
    this.wake();
  }

  // ---- Animation ----

  private wake() {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = () => {
    const now = seconds();
    const origin = this.root.getBoundingClientRect();
    // Read everything first, then write, so the browser lays the page out once.
    const places = this.workers.map((worker) => (worker.job ? this.rectOf(worker.job.part, origin) : null));
    let busy = false;
    this.workers.forEach((worker, i) => {
      const place = places[i];
      if (place) busy = this.move(worker, place, now, origin.width) || busy;
    });
    if (busy) this.frame = requestAnimationFrame(this.tick);
  };

  /** Moves one cursor. Returns whether it still needs frames. */
  private move(worker: Worker, work: Box, now: number, pageWidth: number) {
    const job = worker.job!;
    const { kind, part } = job;
    const time = Math.max(0, (now - job.start) * job.speed);
    const width = work.right - work.left;
    const height = work.bottom - work.top;
    let boxOpacity = 1;
    let cursorOpacity = 1;

    if (job.leaving === null && time > FLY + DRAG + REST) this.recall(worker);

    if (job.leaving === null) {
      const fly = ease(clamp(time / FLY, 0, 1));
      job.drawn = ease(clamp((time - FLY) / DRAG, 0, 1));
      const curve = Math.sin(fly * Math.PI) * 40;
      worker.x = job.fromX + (work.left - job.fromX) * fly + width * job.drawn + curve;
      worker.y = job.fromY + (work.top - job.fromY) * fly + height * job.drawn;
      this.shape(kind, part, job.drawn);
    } else {
      const gone = clamp(((now - job.leaving) * Math.max(1, job.speed)) / LEAVE, 0, 1);
      boxOpacity = 1 - clamp(gone * 2.5, 0, 1);
      cursorOpacity = 1 - gone;
      worker.y = job.fromY + ease(gone) * 26;
      if (gone >= 1) {
        worker.job = null;
        part.style.translate = '';
      }
    }

    const away = worker.job !== null && time > 0;
    const { box, cursor, tag } = worker;
    cursor.style.opacity = away ? `${cursorOpacity}` : '0';
    cursor.style.transform = `translate(${worker.x}px, ${worker.y}px)`;
    // Keep the tag on the page.
    const overflow = worker.x + 16 + tag.offsetWidth - (pageWidth - 8);
    tag.style.transform = `translateX(${-Math.min(Math.max(0, overflow), Math.max(0, worker.x + 8))}px)`;
    box.toggleAttribute('data-filled', kind === 'build');
    box.style.opacity = job.drawn > 0 && away ? `${boxOpacity}` : '0';
    box.style.transform = `translate(${work.left}px, ${work.top}px)`;
    box.style.width = `${width * job.drawn}px`;
    box.style.height = `${height * job.drawn}px`;

    return worker.job !== null;
  }

  /** What the work itself does while its box is being drawn. */
  private shape(kind: Kind, part: HTMLElement, drawn: number) {
    if (kind === 'build') {
      if (drawn <= 0) return;
      part.style.opacity = '';
      const hidden = 100 - drawn * 100;
      part.style.clipPath = drawn < 1 ? `inset(-10px ${hidden}% ${hidden}% -10px)` : '';
      if ('stretch' in part.dataset) part.style.fontStretch = `${NARROWEST + (TITLE_WIDTH - NARROWEST) * drawn}%`;
    } else if (part === this.name) {
      this.setStretch(NARROWEST + (this.stretch - NARROWEST) * drawn);
    } else {
      part.style.translate = `0 ${-Math.sin(drawn * Math.PI) * 9}px`; // picked up and put back down
    }
  }

  /** Lights the words of the about text as they pass up the screen. */
  private light() {
    if (!this.words.length) return;
    const text = this.words[0].parentElement!.getBoundingClientRect();
    const start = window.innerHeight * 0.82;
    const end = window.innerHeight * 0.5;
    const progress = this.still ? 1 : clamp((start - text.top) / (start - end + text.height * 0.6), 0, 1);
    this.words.forEach((word, i) => word.toggleAttribute('data-lit', progress * this.words.length > i));
  }

  private rectOf(el: HTMLElement, origin: DOMRect): Box {
    const r = el.getBoundingClientRect();
    return {
      left: r.left - origin.left - PADDING,
      top: r.top - origin.top - PADDING,
      right: r.right - origin.left + PADDING,
      bottom: r.bottom - origin.top + PADDING,
    };
  }

  // ---- The name ----

  private setStretch(value: number) {
    this.name.style.fontStretch = `${value}%`;
  }

  /** Finds the font width at which the name exactly fills its line. */
  private fit() {
    this.letters?.clear();
    const room = this.name.parentElement!.clientWidth - 4; // the last letter leans out a little
    const before = this.name.style.fontStretch;
    let low = NARROWEST;
    let high = WIDEST;
    for (let i = 0; i < 8; i++) {
      const middle = (low + high) / 2;
      this.setStretch(middle);
      if (this.name.offsetWidth > room) high = middle;
      else low = middle;
    }
    this.stretch = low;
    const building = this.workers.some(({ job }) => job?.kind === 'intro' && job.part === this.name && job.leaving === null);
    if (building || (this.waiting && !this.still && before)) this.name.style.fontStretch = before;
    else this.setStretch(this.stretch);
  }
}

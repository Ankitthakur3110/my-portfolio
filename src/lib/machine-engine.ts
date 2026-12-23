// Runs every moving part of the page from one clock. The parts are plain markup
// with data attributes, so the page is complete without JavaScript.
//
//   data-physics         a heading whose letters the marbles bounce off
//   data-run="10"        marbles travelling along paths, one lap in 10 seconds
//   data-spin="10"       one turn in 10 seconds
//   data-bob="2"         floats up and down, starting 2 radians in
//   data-swing="52,2.6"  swings 52 degrees each way every 2.6 seconds
//   data-cradle="1"      an end ball of the cradle: 1 is the left, -1 the right
//   data-race="7"        rolls along its row every 7 seconds
//   data-slope="1"       a ramp with a rolling marble: 1 runs down to the right

import { MarblePhysics } from './marble-physics';

const SAMPLES = 400;

interface Run {
  seconds: number;
  phase: number;
  fade: boolean;
  points: { x: number; y: number }[];
  marbles: SVGGElement[];
}

interface Options {
  root: HTMLElement;
  onMotion: (moving: boolean) => void;
}

const turn = (el: Element, degrees: number) => el.setAttribute('transform', `rotate(${degrees.toFixed(2)})`);

export class MachineEngine {
  private readonly events = new AbortController();
  private readonly resize: ResizeObserver;
  private readonly onScreen = new Set<Element>();
  private readonly visibility: IntersectionObserver;
  private readonly physics: MarblePhysics[];
  private readonly runs: Map<Element, Run>;
  private readonly parts: HTMLElement[];
  private moving = true;
  private time = 3;
  private boost = 0;
  private lastTime = 0;
  private lastScroll = window.scrollY;
  private frame = 0;

  constructor(private readonly o: Options) {
    const { signal } = this.events;
    this.physics = this.all('[data-physics]').map((box) => new MarblePhysics(box));
    this.runs = new Map(this.all('[data-run]').map((el) => [el, readRun(el)]));
    this.parts = this.all('[data-run], [data-spin], [data-bob], [data-swing], [data-cradle], [data-race], [data-slope]');

    for (const physics of this.physics) {
      const { box } = physics;
      const locate = (e: PointerEvent) => {
        const { left, top } = box.getBoundingClientRect();
        return { x: e.clientX - left, y: e.clientY - top };
      };
      box.addEventListener(
        'click',
        (e) => {
          const { x, y } = locate(e as PointerEvent);
          physics.burst(x, y, 9);
          this.showWhilePaused(physics, 0.4);
        },
        { signal },
      );
      box.addEventListener(
        'pointermove',
        (e) => {
          if (e.pointerType === 'mouse') physics.pointer = locate(e);
        },
        { signal },
      );
      box.addEventListener('pointerleave', () => (physics.pointer = null), { signal });
    }

    const refit = () => {
      if (signal.aborted) return;
      for (const physics of this.physics) {
        physics.fit();
        physics.draw();
      }
    };
    this.resize = new ResizeObserver(refit);
    this.physics.forEach(({ box }) => this.resize.observe(box));
    document.fonts.ready.then(refit); // the letters change shape when the font arrives

    // Only what is on screen moves, which keeps phones cool.
    this.visibility = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) this.onScreen.add(target);
        else this.onScreen.delete(target);
      }
    });
    this.physics.forEach(({ box }) => this.visibility.observe(box));
    this.parts.forEach((part) => this.visibility.observe(frameOf(part)));

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    reduced.addEventListener('change', () => this.setMotion(!reduced.matches), { signal });
    this.setMotion(!reduced.matches);

    // Start as if the machine had been running, so the first view is not empty.
    for (const physics of this.physics) {
      physics.advance(4);
      physics.draw();
    }
    this.parts.forEach((part) => this.place(part));
    this.frame = requestAnimationFrame(this.loop);
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.events.abort();
    this.resize.disconnect();
    this.visibility.disconnect();
  }

  setMotion(moving: boolean) {
    this.moving = moving;
    this.o.onMotion(moving);
  }

  pour() {
    const [first] = this.physics;
    if (!first) return;
    first.pour();
    this.showWhilePaused(first, 0.5);
  }

  private all(selector: string) {
    return [...this.o.root.querySelectorAll<HTMLElement>(selector)];
  }

  /** With motion paused, a click still shows its marbles, already landed. */
  private showWhilePaused(physics: MarblePhysics, seconds: number) {
    if (this.moving) return;
    physics.advance(seconds);
    physics.draw();
  }

  private loop = (now: number) => {
    this.frame = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    if (!this.moving) return;

    // Scrolling winds the machine up.
    const scrolled = Math.abs(window.scrollY - this.lastScroll);
    this.lastScroll = window.scrollY;
    this.boost += (Math.min(4, scrolled / 14) - this.boost) * 0.12;
    this.time += dt * (1 + this.boost);

    for (const part of this.parts) if (this.onScreen.has(frameOf(part))) this.place(part);
    for (const physics of this.physics) {
      if (!this.onScreen.has(physics.box)) continue;
      physics.advance(dt);
      physics.draw();
    }
  };

  private place(el: HTMLElement) {
    const t = this.time;
    const { spin, bob, swing, cradle, race, slope } = el.dataset;
    const run = this.runs.get(el);
    if (run) {
      run.marbles.forEach((marble, i) => {
        const lap = (t / run.seconds + run.phase + i / run.marbles.length) % 1;
        const { x, y } = run.points[Math.floor(lap * run.points.length)];
        marble.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        if (run.fade) marble.setAttribute('opacity', Math.min(1, lap * 14, (1 - lap) * 14).toFixed(2));
      });
    } else if (spin) {
      turn(el, ((t / Number(spin)) * 360) % 360);
    } else if (bob) {
      el.setAttribute('transform', `translate(0 ${(Math.sin(t * 2 + Number(bob)) * 9).toFixed(1)})`);
    } else if (swing) {
      const [reach, seconds] = swing.split(',').map(Number);
      turn(el, Math.sin((t * Math.PI * 2) / seconds) * reach * (0.75 + 0.25 * Math.sin(t * 1.7)));
    } else if (cradle) {
      const side = Number(cradle);
      turn(el, side * Math.max(0, Math.sin(t * 3.6) * side) * 42);
    } else if (race) {
      const at = (1 - Math.cos((t * Math.PI) / Number(race) + Number(race) * 7)) / 2;
      el.style.left = `calc((100% - 20px) * ${at.toFixed(4)})`;
    } else if (slope) {
      const marble = el.lastElementChild as HTMLElement;
      const u = (t / 6 + Number(el.dataset.start)) % 1;
      const x = -4 + (u * u * 0.55 + u * 0.45) * 108;
      marble.style.left = `${slope === '1' ? x : 100 - x}%`;
      marble.style.top = `${30 + x * 0.58}%`;
    }
  }
}

/** The box to watch for a part: moving SVG groups are better judged by their whole picture. */
function frameOf(part: Element): Element {
  return (part as SVGElement).ownerSVGElement ?? part;
}

/** Turns a group's paths into evenly timed points. Marbles gather speed as they fall. */
function readRun(group: HTMLElement): Run {
  const points = [...group.querySelectorAll<SVGPathElement>('path[data-share]')].flatMap((path) => {
    const n = 240;
    const length = path.getTotalLength();
    const line = Array.from({ length: n + 1 }, (_, i) => path.getPointAtLength((length * i) / n));
    const steady = path.dataset.steady !== undefined;

    const time = [0];
    let apex = line[0].y; // where the current fall began
    for (let i = 1; i <= n; i++) {
      apex = line[i].y < line[i - 1].y ? line[i].y : Math.min(apex, line[i].y);
      time.push(time[i - 1] + 1 / (steady ? 1 : Math.sqrt(26 + Math.min(130, nextApex(line, i, apex)))));
    }
    const count = Math.round(SAMPLES * Number(path.dataset.share));
    let k = 0;
    return Array.from({ length: count }, (_, i) => {
      const want = (time[n] * i) / count;
      while (time[k + 1] < want) k++;
      const f = (want - time[k]) / (time[k + 1] - time[k]);
      const [a, b] = [line[k], line[k + 1]];
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
    });
  });
  return {
    seconds: Number(group.dataset.run),
    phase: Number(group.dataset.phase ?? 0),
    fade: group.dataset.fade !== undefined,
    points,
    marbles: [...group.querySelectorAll<SVGGElement>('[data-marble]')],
  };
}

/** How far a marble is below the top of its hop, whether it is going up or down. */
function nextApex(line: DOMPoint[], i: number, apex: number) {
  let top = apex;
  for (let j = i; j < line.length - 1 && line[j + 1].y < line[j].y; j++) top = Math.min(top, line[j + 1].y);
  return line[i].y - top;
}

// Projects nested inside each other. Every project fills the window and holds the next one as
// a small live window in its corner. Scrolling zooms into that window until it fills the screen.
// Zooming about one fixed point is what lines each project up with the window it came from.

const WINDOW = 0.2; // size of the next project inside the current one
const POINT = { x: 0.9625, y: 0.9 }; // of the stage
const HOLD = 0.42; // share of each step spent standing still, so there is time to read
const NARROW = 860;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export class CrewZoom {
  private readonly events = new AbortController();
  private readonly panels: HTMLElement[];
  private frame = 0;

  constructor(private readonly track: HTMLElement) {
    this.panels = [...track.querySelectorAll<HTMLElement>('[data-panel]')];
    const { signal } = this.events;
    window.addEventListener('scroll', () => this.queue(), { signal, passive: true });
    window.addEventListener('resize', () => this.arrange(), { signal });
    // Every panel has things to use. Reaching one by keyboard has to bring it on screen.
    track.addEventListener(
      'focusin',
      (e) => {
        const i = this.panels.findIndex((panel) => panel.contains(e.target as Node));
        if (this.on && i >= 0 && !this.panels[i].hasAttribute('data-current')) this.go(i, 'instant');
      },
      { signal },
    );
    // Links elsewhere can lead straight to one project.
    document.querySelectorAll<HTMLElement>('[data-go]').forEach((link) =>
      link.addEventListener(
        'click',
        (e) => {
          if (e.ctrlKey || e.metaKey || e.shiftKey) return;
          e.preventDefault();
          this.go(Number(link.dataset.go));
        },
        { signal },
      ),
    );
    this.arrange();
  }

  private go(i: number, behavior: ScrollBehavior = 'smooth') {
    const box = this.on ? this.track.getBoundingClientRect() : this.panels[i].getBoundingClientRect();
    const share = this.on ? i / (this.panels.length - 1) : 0;
    window.scrollTo({ top: box.top + window.scrollY + share * Math.max(0, box.height - window.innerHeight), behavior });
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.events.abort();
    this.track.removeAttribute('data-zoom');
    this.track.style.height = '';
    this.panels.forEach((panel) => this.reset(panel)); // its colours are set in the markup and must stay
  }

  private reset(panel: HTMLElement) {
    for (const property of ['transform', 'transform-origin', 'visibility', '--said']) panel.style.removeProperty(property);
  }

  private get on() {
    return this.track.hasAttribute('data-zoom');
  }

  /** Small windows keep the plain list. */
  private arrange() {
    const on = window.innerWidth > NARROW;
    this.track.toggleAttribute('data-zoom', on);
    this.track.style.height = on ? `${100 + (this.panels.length - 1) * 120}vh` : '';
    this.panels.forEach((panel) => {
      panel.style.transformOrigin = on ? `${POINT.x * 100}% ${POINT.y * 100}%` : '';
      if (!on) this.reset(panel);
    });
    this.queue();
  }

  private queue() {
    if (!this.on || this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.place();
    });
  }

  private place() {
    const box = this.track.getBoundingClientRect();
    if (box.bottom < -50 || box.top > window.innerHeight + 50) return;
    const steps = this.panels.length - 1;
    const along = clamp(-box.top / Math.max(1, box.height - window.innerHeight), 0, 1) * steps;
    const step = Math.min(steps - 1, Math.floor(along));
    const moving = clamp((along - step - HOLD / 2) / (1 - HOLD), 0, 1);
    const at = step + moving * moving * (3 - 2 * moving);
    this.panels.forEach((panel, i) => {
      const depth = i - at; // 0 fills the stage, 1 is the window, below 0 has gone past
      const shown = depth > -0.999 && depth < 2.4;
      panel.style.visibility = shown ? 'visible' : 'hidden';
      panel.toggleAttribute('data-current', Math.abs(depth) < 0.5);
      if (!shown) return;
      panel.style.transform = `scale(${WINDOW ** depth})`;
      // What it says fades as you pass into the next one, so the two never compete.
      panel.style.setProperty('--said', `${clamp(1 + depth * 2.4, 0, 1)}`);
    });
  }
}

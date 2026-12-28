// The name leans towards the pointer: letters close to it grow wide and heavy while the
// others give up exactly as much room, so the line keeps its length.

const WIDTH = { min: 62, max: 125, swing: 46 };
const WEIGHT = { rest: 800, min: 480, max: 900, swing: 330 };
const REACH = 0.17; // of the line's length

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export class CrewName {
  private readonly letters: { el: HTMLElement; pull: number }[];
  private readonly events = new AbortController();
  private pointer: number | null = null;
  private strength = 0;
  private frame = 0;
  private last = 0;

  /**
   * @param restWidth the font width at which the name fills its line
   * @param ready whether the name is finished and free to play with
   */
  constructor(
    private readonly name: HTMLElement,
    private readonly restWidth: () => number,
    private readonly ready: () => boolean,
  ) {
    this.letters = [...name.querySelectorAll<HTMLElement>('[data-letter]')].map((el) => ({ el, pull: 0 }));
    const area = name.parentElement!;
    const { signal } = this.events;
    area.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse' || !this.ready()) return;
        this.pointer = e.clientX;
        this.wake();
      },
      { signal },
    );
    area.addEventListener('pointerleave', () => this.release(), { signal });
  }

  /** Lets the letters go back to rest. */
  release() {
    this.pointer = null;
    this.wake();
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.events.abort();
    this.clear();
  }

  /** Drops every letter's own shape, for instance before the line is measured. */
  clear() {
    for (const letter of this.letters) {
      letter.pull = 0;
      letter.el.style.fontStretch = '';
      letter.el.style.fontWeight = '';
    }
  }

  private wake() {
    if (this.frame) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.frame = 0;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.last) / 1000));
    this.last = now;
    const follow = 1 - Math.exp(-dt * 11);
    this.strength += ((this.pointer === null ? 0 : 1) - this.strength) * follow;
    if (!this.ready() || (this.pointer === null && this.strength < 0.01)) {
      this.strength = 0;
      this.clear();
      return;
    }

    if (this.pointer !== null) {
      const { pointer } = this;
      const reach = this.name.offsetWidth * REACH;
      const places = this.letters.map(({ el }) => {
        const r = el.getBoundingClientRect();
        return r.left + r.width / 2;
      });
      this.letters.forEach((letter, i) => {
        const target = Math.exp(-(((places[i] - pointer) / reach) ** 2));
        letter.pull += (target - letter.pull) * follow;
      });
    }
    const average = this.letters.reduce((sum, { pull }) => sum + pull, 0) / this.letters.length;
    const rest = this.restWidth();
    for (const { el, pull } of this.letters) {
      const lean = (pull - average) * this.strength;
      el.style.fontStretch = `${clamp(rest + lean * WIDTH.swing, WIDTH.min, WIDTH.max)}%`;
      el.style.fontWeight = `${Math.round(clamp(WEIGHT.rest + lean * WEIGHT.swing, WEIGHT.min, WEIGHT.max))}`;
    }
    this.frame = requestAnimationFrame(this.tick);
  };
}

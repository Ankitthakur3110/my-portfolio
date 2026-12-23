import styles from './marble.module.css';

// The five marble machines, one per chapter. The engine in src/lib/machine-engine.ts
// moves anything with a data attribute; its notes explain each one.

const CREAM = 'var(--cream)';
const RED = 'var(--red)';
const YELLOW = 'var(--yellow)';
const MINT = 'var(--mint)';
const VIOLET = 'var(--violet)';
const BLUE = 'var(--blue)';
const PALETTE = [RED, YELLOW, MINT, VIOLET, BLUE];
const INK = '#1d1026';

function Marble({ color, r = 14 }: { color: string; r?: number }) {
  return (
    <g data-marble>
      <circle r={r} fill={color} />
      <circle cx={-r * 0.32} cy={-r * 0.36} r={r * 0.28} fill="#fff" fillOpacity="0.75" />
    </g>
  );
}

function Rail({ d }: { d: string }) {
  return <path d={d} fill="none" stroke={CREAM} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />;
}

function Machine({ label, height = 500, children }: { label: string; height?: number; children: React.ReactNode }) {
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 600 ${height}`} className={styles.machine}>
      {children}
    </svg>
  );
}

/** Eight marbles: lifted by a wheel, rolling back down three ramps. */
function Wheel() {
  return (
    <Machine label="Animated wheel lifting eight marbles, which roll back down three ramps">
      <Rail d="M205 110 L528 147" />
      <Rail d="M572 152 Q572 206 532 210 L414 231" />
      <Rail d="M364 236 Q366 284 404 287 L528 311" />
      <Rail d="M575 320 Q572 366 530 370 L300 420" />
      <path d="M190 250 L120 490 M190 250 L260 490" stroke="#6d4fb8" strokeWidth="16" strokeLinecap="round" />
      <g transform="translate(190 250)">
        <g data-spin="10">
          <circle r="128" fill="none" stroke={VIOLET} strokeWidth="14" />
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 45})`}>
              <path d="M0 0 V138" stroke={VIOLET} strokeWidth="9" />
              <path
                d="M-23 155 A25 25 0 0 0 23 155"
                fill="none"
                stroke={CREAM}
                strokeWidth="7"
                strokeLinecap="round"
              />
            </g>
          ))}
          <circle r="42" fill={YELLOW} />
          <circle cx="22" r="7" fill={INK} />
          <circle cx="-22" r="7" fill={INK} />
        </g>
      </g>
      <g data-run="10">
        <path data-share="0.5" data-steady d="M190 410 A160 160 0 0 1 190 90" fill="none" />
        <path
          data-share="0.5"
          d="M190 90 L535 130 Q565 135 560 165 Q556 190 530 192 L405 215 Q378 220 380 245 Q383 268 405 270 L535 295 Q562 300 558 328 Q554 350 528 352 L300 402 Q240 414 190 410"
          fill="none"
        />
        {[RED, YELLOW, MINT, BLUE, RED, YELLOW, MINT, BLUE].map((color, i) => (
          <Marble key={i} color={color} r={15} />
        ))}
      </g>
    </Machine>
  );
}

const PEG_GAP = 74;
const PEG_ROWS = 6;
const pegX = (row: number, i: number) => 300 + (i - row / 2) * PEG_GAP;
const pegY = (row: number) => 86 + row * 52;
const slotX = (slot: number) => 300 + (slot - 3) * PEG_GAP;
const HEAPS = [0, 1, 2, 3, 2, 1, 0];
const ROUTES = ['LRLRLR', 'RRLRLL', 'LLRLRL', 'RLRRLR', 'RRRLRR', 'LLLRLL', 'LRRLLR', 'RLLLRL'];

/** The bouncing path of a marble that goes left or right at each peg. */
function pegRoute(turns: string) {
  let slot = 0;
  let d = `M300 -10 L300 ${pegY(0) - 23}`;
  [...turns].forEach((turn, row) => {
    const x = pegX(row, slot);
    if (turn === 'R') slot++;
    const last = row === PEG_ROWS - 1;
    const nextX = last ? slotX(slot) : pegX(row + 1, slot);
    const nextY = last ? 482 - HEAPS[slot] * 28 : pegY(row + 1) - 23;
    d += ` Q${x + (nextX - x) * 0.55} ${pegY(row) - 58} ${nextX} ${nextY}`;
  });
  return d;
}

/** Every marble takes its own way down through the pegs. */
function PegBoard() {
  return (
    <Machine label="Animated peg board with marbles bouncing down into seven slots">
      {Array.from({ length: PEG_ROWS }, (_, row) =>
        Array.from({ length: row + 1 }, (_, i) => (
          <circle key={`${row}-${i}`} cx={pegX(row, i)} cy={pegY(row)} r="9" fill={CREAM} />
        )),
      )}
      <Rail d={`${Array.from({ length: 8 }, (_, i) => `M${300 + (i - 3.5) * PEG_GAP} 404 V500`).join(' ')} M41 500 H559`} />
      {HEAPS.map((count, slot) =>
        Array.from({ length: count }, (_, i) => (
          <circle key={`${slot}-${i}`} cx={slotX(slot)} cy={482 - i * 28} r="14" fill={PALETTE[(slot + i) % 5]} />
        )),
      )}
      {ROUTES.map((turns, i) => (
        <g key={turns} data-run="5.2" data-phase={i / ROUTES.length} data-fade>
          <path data-share="1" d={pegRoute(turns)} fill="none" />
          <Marble color={PALETTE[i % 5]} />
        </g>
      ))}
    </Machine>
  );
}

const CLOUDS = [
  { x: 110, y: 80, color: RED, bob: '0.1', phase: 0, route: 'M110 90 V244 L284 344 Q300 354 300 378 V420' },
  { x: 300, y: 50, color: YELLOW, bob: '2', phase: 0.12, route: 'M300 60 V420' },
  { x: 490, y: 80, color: BLUE, bob: '4', phase: 0.23, route: 'M490 90 V244 L316 344 Q300 354 300 378 V420' },
];

/** Many clouds feeding one dial. */
function Funnel() {
  return (
    <Machine label="Animated clouds dropping marbles into one funnel above a moving dial">
      {CLOUDS.map((cloud) => (
        <g key={cloud.x} data-run="3.6" data-phase={cloud.phase} data-fade>
          <path data-share="1" d={cloud.route} fill="none" />
          {[0, 1, 2].map((i) => (
            <Marble key={i} color={cloud.color} r={12} />
          ))}
        </g>
      ))}
      {CLOUDS.map((cloud) => (
        <g key={cloud.x} transform={`translate(${cloud.x} ${cloud.y})`}>
          <g data-bob={cloud.bob}>
            <path d="M-66 26 A30 30 0 0 1 -52 -26 A42 42 0 0 1 26 -36 A33 33 0 0 1 66 26 Z" fill={cloud.color} />
          </g>
        </g>
      ))}
      <Rail d="M62 232 L276 357 V396" />
      <Rail d="M538 232 L324 357 V396" />
      <path d="M200 500 A100 100 0 0 1 400 500 Z" fill={CREAM} />
      <path
        d="M224 494 A76 76 0 0 1 376 494"
        fill="none"
        stroke="#12403c"
        strokeWidth="10"
        strokeDasharray="4 18"
      />
      <g transform="translate(300 494)">
        <g data-swing="52,2.6">
          <path d="M-5 0 L0 -70 L5 0 Z" fill={RED} />
        </g>
        <circle r="11" fill="#12403c" />
      </g>
    </Machine>
  );
}

/** Five balls for five months. */
function Cradle() {
  return (
    <Machine label="Animated cradle of five swinging balls" height={460}>
      <path
        d="M110 440 V60 H490 V440 M70 440 H530"
        fill="none"
        stroke={CREAM}
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {PALETTE.map((color, i) => (
        <g key={color} transform={`translate(${172 + i * 64} 60)`}>
          <g data-cradle={i === 0 ? '1' : i === PALETTE.length - 1 ? '-1' : undefined}>
            <path d="M0 0 V260" stroke={CREAM} strokeWidth="3" />
            <circle cy="290" r="31" fill={color} />
            <circle cx="-10" cy="279" r="8" fill="#fff" fillOpacity="0.7" />
          </g>
        </g>
      ))}
    </Machine>
  );
}

/** A step for each year of the degree. */
function Steps() {
  const steps = [2017, 2018, 2019, 2020].map((year, i) => ({ year, x: 60 + i * 120, y: 120 + i * 88 }));
  const route = steps.reduce((d, { x, y }, i) => {
    const from = { x: x + 60, y: y - 16 };
    return i < steps.length - 1
      ? `${d} Q${from.x + 66} ${from.y - 110} ${from.x + 120} ${from.y + 88}`
      : `${d} Q${from.x + 70} ${from.y - 90} ${from.x + 140} 470`;
  }, 'M20 20 Q80 10 120 104');
  return (
    <Machine label="Animated marbles bouncing down four steps, one for each year from 2017 to 2020" height={480}>
      {steps.map(({ year, x, y }, i) => (
        <g key={year}>
          <rect x={x} y={y} width="120.5" height={480 - y} fill={PALETTE[i]} />
          <text x={x + 60} y={y + 44} textAnchor="middle" fill={INK} className={styles.year}>
            {year}
          </text>
        </g>
      ))}
      <g data-run="4.4" data-fade>
        <path data-share="1" d={route} fill="none" />
        {[0, 1, 2].map((i) => (
          <Marble key={i} color={CREAM} r={16} />
        ))}
      </g>
    </Machine>
  );
}

const machines: Record<string, () => JSX.Element> = {
  trading: Wheel,
  xperimentor: PegBoard,
  blaze: Funnel,
  ehg: Cradle,
  degree: Steps,
};

export default function ChapterMachine({ id }: { id: string }) {
  const Drawing = machines[id];
  return Drawing ? <Drawing /> : null;
}

'use client';

// Small working versions of the four projects. Every name and number in them is made up.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Built } from '@/data/crew';
import styles from './demos.module.css';

interface DemoProps {
  built: Built;
}

/** The window around a demo. It turns over to tell how the real project was built. */
function Frame({ title, built, children }: { title: string; built: Built; children: ReactNode }) {
  const [telling, setTelling] = useState(false);
  const parts = [
    { heading: 'The problem', text: built.problem },
    { heading: 'What I did', text: built.did },
    { heading: 'What changed', text: built.changed },
  ];
  return (
    <div className={styles.demo}>
      <div role="group" aria-label="Show" className={styles.bar}>
        <button type="button" aria-pressed={!telling} onClick={() => setTelling(false)}>
          {title}
        </button>
        <button type="button" aria-pressed={telling} onClick={() => setTelling(true)}>
          How I built it
        </button>
      </div>
      {/* Hidden, not removed, so the demo is as you left it when you come back. */}
      <div hidden={telling} className={styles.body}>
        {children}
      </div>
      {telling ? (
        <div className={styles.built}>
          <ol>
            {parts.map((part) => (
              <li key={part.heading}>
                <h4>{part.heading}</h4>
                <p>{part.text}</p>
              </li>
            ))}
          </ol>
          {built.hardest && (
            <p className={styles.hardest}>
              <strong>The hardest part.</strong> {built.hardest}
            </p>
          )}
        </div>
      ) : (
        <p className={styles.note}>A small working demo with made-up data.</p>
      )}
    </div>
  );
}

// ---- Trading ----

const MARKET = [
  { name: 'Northwind', price: 182.4 },
  { name: 'Acme Foods', price: 64.15 },
  { name: 'Globex', price: 301.8 },
  { name: 'Initech', price: 47.32 },
  { name: 'Umbra Energy', price: 118.05 },
];

interface Order {
  id: number;
  side: 'Buy' | 'Sell';
  name: string;
  quantity: number;
  price: number;
  filled: boolean;
}

function TradingDemo({ built }: DemoProps) {
  const root = useRef<HTMLDivElement>(null);
  const [prices, setPrices] = useState(() => MARKET.map(({ price }) => ({ price, move: 0 })));
  const [picked, setPicked] = useState(0);
  const [quantity, setQuantity] = useState(100);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => {
      const el = root.current;
      // Only while someone is looking, and not when the page is paused.
      if (!el || el.closest('[data-paused]')) return;
      if (el.closest('[data-zoom]') && !el.closest('[data-current]')) return;
      const box = el.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      setPrices((now) =>
        now.map(({ price }, i) => {
          if (Math.random() < 0.45) return { price, move: 0 };
          const pull = (MARKET[i].price - price) * 0.08;
          const move = (Math.random() - 0.5) * MARKET[i].price * 0.004 + pull;
          return { price: price + move, move };
        }),
      );
    }, 700);
    return () => clearInterval(timer);
  }, []);

  const place = (side: Order['side']) => {
    const id = Date.now();
    const order = { id, side, name: MARKET[picked].name, quantity, price: prices[picked].price, filled: false };
    setOrders((now) => [order, ...now].slice(0, 3));
    setTimeout(() => setOrders((now) => now.map((o) => (o.id === id ? { ...o, filled: true } : o))), 900);
  };

  return (
    <Frame title="Place an order" built={built}>
      <div ref={root} className={styles.trading}>
        <ul className={styles.market}>
          {MARKET.map((stock, i) => (
            <li key={stock.name}>
              <button type="button" aria-pressed={i === picked} onClick={() => setPicked(i)}>
                <span>{stock.name}</span>
                <span data-move={prices[i].move > 0 ? 'up' : prices[i].move < 0 ? 'down' : undefined}>
                  {prices[i].price.toFixed(2)}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div>
          <div className={styles.ticket}>
            <strong>{MARKET[picked].name}</strong>
            <div className={styles.stepper}>
              <button type="button" aria-label="Fewer shares" onClick={() => setQuantity(Math.max(50, quantity - 50))}>
                −
              </button>
              <span aria-live="polite">{quantity} shares</span>
              <button type="button" aria-label="More shares" onClick={() => setQuantity(Math.min(1000, quantity + 50))}>
                +
              </button>
            </div>
            <div className={styles.row}>
              <button type="button" className={styles.main} onClick={() => place('Buy')}>
                Buy
              </button>
              <button type="button" className={styles.plain} onClick={() => place('Sell')}>
                Sell
              </button>
            </div>
          </div>
          <ul aria-live="polite" className={styles.orders}>
            {orders.length === 0 && <li>Your orders will show up here.</li>}
            {orders.map((order) => (
              <li key={order.id}>
                <span>
                  {order.side} {order.quantity} {order.name}
                </span>
                <b data-done={order.filled || undefined}>{order.filled ? 'Filled' : 'Sending'}</b>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Frame>
  );
}

// ---- Xperimentor ----

const QUIZ = [
  {
    ask: 'A page loads 10,000 rows and scrolls badly. What helps most?',
    options: ['A faster font', 'Drawing only the rows on screen', 'More colors'],
    right: 1,
    why: 'The browser only has to draw what you can see.',
  },
  {
    ask: 'What does lazy loading do?',
    options: ['Loads things when they are needed', 'Makes the server sleep', 'Hides slow pages'],
    right: 0,
    why: 'Less to download at the start means a quicker first screen.',
  },
  {
    ask: 'Where should a password be checked?',
    options: ['In the browser', 'In the address bar', 'On the server'],
    right: 2,
    why: 'Anything in the browser can be changed by the person using it.',
  },
];

function QuizDemo({ built }: DemoProps) {
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const question = QUIZ[step];

  const choose = (i: number) => {
    if (answer !== null) return;
    setAnswer(i);
    if (i === question.right) setScore(score + 1);
  };
  const next = () => {
    setAnswer(null);
    setStep(step + 1);
  };
  const again = () => {
    setStep(0);
    setScore(0);
    setAnswer(null);
  };

  return (
    <Frame title="Take the quiz" built={built}>
      <div className={styles.quiz}>
        <div className={styles.progress}>
          {QUIZ.map((_, i) => (
            <i key={i} data-on={i < step || (i === step && answer !== null) || undefined} />
          ))}
        </div>
        {question ? (
          <>
            <p className={styles.ask}>{question.ask}</p>
            <div className={styles.options}>
              {question.options.map((option, i) => (
                <button
                  key={option}
                  type="button"
                  disabled={answer !== null && i !== answer && i !== question.right}
                  data-result={
                    answer === null ? undefined : i === question.right ? 'right' : i === answer ? 'wrong' : undefined
                  }
                  onClick={() => choose(i)}
                >
                  {option}
                </button>
              ))}
            </div>
            <div aria-live="polite" className={styles.after}>
              {answer !== null && (
                <>
                  <span>
                    {answer === question.right ? 'Right. ' : 'Not quite. '}
                    {question.why}
                  </span>
                  <button type="button" className={styles.main} onClick={next}>
                    {step === QUIZ.length - 1 ? 'See score' : 'Next'}
                  </button>
                </>
              )}
            </div>
          </>
        ) : (
          <div aria-live="polite" className={styles.score}>
            <strong>
              {score} of {QUIZ.length}
            </strong>
            <p>{score === QUIZ.length ? 'Perfect. You could teach this class.' : 'Good try. Want another go?'}</p>
            <button type="button" className={styles.main} onClick={again}>
              Start again
            </button>
          </div>
        )}
      </div>
    </Frame>
  );
}

// ---- Blaze CMP ----

const CALM = [34, 38, 31, 42, 36, 40, 33, 37, 41, 35, 39, 36];
const BUSY = [34, 38, 41, 46, 52, 58, 67, 74, 81, 88, 93, 96];
const STAGES = [
  { status: 'Needs attention', text: 'payments-api is using 96% of its processor.', action: 'Open a ticket' },
  { status: 'Ticket open', text: 'Ticket 1042 is with you. Two more servers would share the load.', action: 'Add 2 servers' },
  { status: 'All clear', text: 'Load is back to normal and ticket 1042 is closed.', action: 'Break it again' },
];

function CloudDemo({ built }: DemoProps) {
  const [stage, setStage] = useState(0);
  const bars = stage === 2 ? CALM : BUSY;
  const accounts = [
    { name: 'payments-api', load: bars[bars.length - 1] },
    { name: 'web-store', load: 41 },
    { name: 'reports-db', load: 28 },
  ];
  return (
    <Frame title="Fix the alert" built={built}>
      <div className={styles.cloud}>
        <ul className={styles.accounts}>
          {accounts.map((account) => (
            <li key={account.name}>
              <span>{account.name}</span>
              <b data-hot={account.load > 80 || undefined}>{account.load}%</b>
              <i style={{ transform: `scaleX(${account.load / 100})` }} data-hot={account.load > 80 || undefined} />
            </li>
          ))}
        </ul>
        <div>
          <div role="img" aria-label={`payments-api load, now ${bars[bars.length - 1]}%`} className={styles.chart}>
            {bars.map((bar, i) => (
              <i key={i} style={{ height: `${bar}%`, transitionDelay: `${i * 25}ms` }} data-hot={bar > 80 || undefined} />
            ))}
          </div>
          <div aria-live="polite" className={styles.alert} data-clear={stage === 2 || undefined}>
            <strong>{STAGES[stage].status}</strong>
            <span>{STAGES[stage].text}</span>
          </div>
          <button type="button" className={styles.main} onClick={() => setStage((stage + 1) % STAGES.length)}>
            {STAGES[stage].action}
          </button>
        </div>
      </div>
    </Frame>
  );
}

// ---- Education Horizon ----

const PUPILS = ['Asha', 'Ben', 'Chitra', 'Dev'];
const ROLES = ['Teacher', 'Student', 'Admin'] as const;
const GRADES = ['A', 'B', 'C'];

function RolesDemo({ built }: DemoProps) {
  const [role, setRole] = useState<(typeof ROLES)[number]>('Teacher');
  const [present, setPresent] = useState([true, true, false, true]);
  const [grade, setGrade] = useState<string | null>(null);
  const here = present.filter(Boolean).length;
  return (
    <Frame title="Switch roles" built={built}>
      <div className={styles.roles}>
        <div role="group" aria-label="Role" className={styles.tabs}>
          {ROLES.map((name) => (
            <button key={name} type="button" aria-pressed={name === role} onClick={() => setRole(name)}>
              {name}
            </button>
          ))}
        </div>
        {role === 'Teacher' && (
          <div className={styles.view}>
            <p>Who is here today?</p>
            <div className={styles.row}>
              {PUPILS.map((pupil, i) => (
                <button
                  key={pupil}
                  type="button"
                  aria-pressed={present[i]}
                  className={styles.toggle}
                  onClick={() => setPresent(present.map((value, j) => (j === i ? !value : value)))}
                >
                  {pupil}
                </button>
              ))}
            </div>
            <p>Grade Asha’s science project</p>
            <div className={`${styles.row} ${styles.grades}`}>
              {GRADES.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  aria-pressed={grade === letter}
                  className={styles.toggle}
                  onClick={() => setGrade(letter)}
                >
                  {letter}
                </button>
              ))}
            </div>
            <small>Now switch to Student to see what Asha sees.</small>
          </div>
        )}
        {role === 'Student' && (
          <dl className={styles.view}>
            <dt>Hello, Asha. Today you are marked</dt>
            <dd>{present[0] ? 'Present' : 'Absent'}</dd>
            <dt>Your science project</dt>
            <dd>{grade ? `Graded ${grade}` : 'Waiting for a grade'}</dd>
          </dl>
        )}
        {role === 'Admin' && (
          <dl className={styles.view}>
            <dt>Attendance today</dt>
            <dd>
              {here} of {PUPILS.length} pupils
            </dd>
            <dt>Projects graded</dt>
            <dd>{grade ? '1 of 4' : 'None yet'}</dd>
          </dl>
        )}
      </div>
    </Frame>
  );
}

export const demos = [TradingDemo, QuizDemo, CloudDemo, RolesDemo];

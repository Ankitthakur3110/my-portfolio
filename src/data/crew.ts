// Content for the "crew" design: eight skills, each with a cursor that builds part of the page.

export interface Skill {
  name: string;
  /** The `data-part` of the element it builds on the first screen. */
  part: string;
  /** On the light page: dark enough for white text. */
  color: string;
  /** On the dark page: light enough for dark text. */
  bright: string;
}

export const skills: Skill[] = [
  { name: 'React', part: 'name', color: '#0a62e8', bright: '#6cb0ff' },
  { name: 'TypeScript', part: 'interfaces', color: '#7a3cff', bright: '#b79bff' },
  { name: 'Node.js', part: 'apis', color: '#0a7d43', bright: '#5fd68b' },
  { name: 'AWS', part: 'cloud', color: '#c94b00', bright: '#ff9f5a' },
  { name: 'Mentoring', part: 'play-1', color: '#cf1b7e', bright: '#ff85c2' },
  { name: 'Architecture', part: 'play-0', color: '#007480', bright: '#4fd0d6' },
  { name: 'Performance', part: 'play-2', color: '#946000', bright: '#f2c14e' },
  { name: 'Code reviews', part: 'play-3', color: '#c62828', bright: '#ff8080' },
];

/** Slides past below the first screen. */
export const strip = [
  'React',
  'Next.js',
  'TypeScript',
  'Node.js',
  'GraphQL',
  'MongoDB',
  'AWS Lambda',
  'Docker',
  'Cypress',
  'Storybook',
];

export const sections = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'story', label: 'Story' },
  { id: 'contact', label: 'Contact' },
];

/** Lights up word by word on scroll. [Bracketed] words take a skill's colour. */
export const about =
  'I build the software people keep open all day: [trading screens], [cloud dashboards] and [classroom tools]. When a product needs it, I build the APIs behind them too. The best way to see how I work is to try some of it.';

export interface Built {
  problem: string;
  did: string;
  changed: string;
  /** In Ankit's own words. Shown once there is one. */
  hardest?: string;
}

export interface Project {
  name: string;
  years: string;
  /** What visitors can do in the demo. */
  play: string;
  text: string;
  tags: string[];
  /** The skill whose colour the project takes. */
  by: string;
  built: Built;
}

/** In the same order as the demos in components/crew/Demos.tsx. */
export const projects: Project[] = [
  {
    name: 'Trading platform',
    years: 'Infosys, 2024 to now',
    play: 'Place an order',
    text: 'When markets move, nobody can wait for a slow screen. I designed the frontend to load and draw only what is needed.',
    tags: ['React', 'Architecture', 'Performance'],
    by: 'Architecture',
    built: {
      problem: 'More than 10,000 people use it, and it had to grow module by module without slowing down.',
      did: 'I set the component structure, state patterns and module boundaries first. Then I loaded code only when needed and cut wasted rendering.',
      changed: 'It got 30–40% faster, with 20–25% fewer production defects. Three modules are live and a fourth is on the way.',
    },
  },
  {
    name: 'Xperimentor',
    years: 'Infosys, 2022 to 2023',
    play: 'Take the quiz',
    text: 'A learning platform where I built quizzes, dashboards and real-time features, along with the APIs behind sign-in and content.',
    tags: ['Full stack', 'APIs', 'Real-time'],
    by: 'Node.js',
    built: {
      problem: 'Courses, quizzes and live communication had to work together for more than 10,000 users.',
      did: 'I worked on both sides: reusable components for the screens, and APIs for sign-in, users and content.',
      changed: 'The reusable components cut development effort by 20–30% and kept the platform consistent.',
    },
  },
  {
    name: 'Blaze CMP',
    years: 'Blazeclan, 2020 to 2022',
    play: 'Fix the alert',
    text: 'One place for companies to watch their cloud accounts and handle tickets. I owned it from the interface to the data.',
    tags: ['React', 'TypeScript', 'Serverless'],
    by: 'AWS',
    built: {
      problem: 'Companies needed cloud monitoring and support tickets together, across many cloud accounts.',
      did: 'I joined both in one React and TypeScript app on serverless APIs, with pipelines preparing live and historical data.',
      changed: 'It served 40+ enterprise clients, 150+ cloud accounts and 2,000–3,000 active users.',
    },
  },
  {
    name: 'Education Horizon',
    years: 'Blazeclan, 2020',
    play: 'Switch roles',
    text: 'One education platform that looks different to everyone who signs in. I built the dashboards for each role.',
    tags: ['React', 'TypeScript', 'Ant Design'],
    by: 'TypeScript',
    built: {
      problem: 'Everyone signs in to the same platform, but each role needs something different from it.',
      did: 'I built a dashboard for each role from shared Ant Design components, and loaded only the code each page needs.',
      changed: 'Assignments, attendance, grading and notifications all look and work the same way.',
    },
  },
];

export const story = [
  { year: '2020', text: 'I started at Blazeclan as a cloud application developer.' },
  { year: '2022', text: 'I moved to Infosys and worked full stack on Xperimentor.' },
  { year: '2024', text: 'I joined the trading platform and designed its frontend.' },
  { year: 'Now', text: 'I lead a team of 8 there.' },
];

export const thanks = 'Along the way Infosys gave me 5+ Spot Awards and named me Best Performer more than once.';

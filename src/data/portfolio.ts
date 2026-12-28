// All site content lives here. In `text` and `heading`, wrap a phrase in
// [square brackets] to make it a key word that the rocket circles.

export const profile = {
  name: 'Ankit Thakur',
  title: 'Software Developer',
  description:
    'Software developer in Indore, India, with 6+ years of experience building scalable web applications with React, Next.js and TypeScript.',
  status: 'Available for opportunities',
  email: 'ankitthakur3110@gmail.com',
  phone: '+91 8602378248',
  linkedin: 'https://linkedin.com/in/ankit-thakur-4b4bb2160',
  github: 'https://github.com/ankitthakur3110',
  /** Where the site is published. Shared links need full addresses. */
  site: 'https://ankitthakur3110.github.io/my-portfolio/',
};

export interface CodeFile {
  name: string;
  source: string;
}

interface BasePage {
  id: string;
  /** Short name shown on the route at the bottom. */
  label: string;
}

export interface IntroPage extends BasePage {
  kind: 'intro';
  text: string;
  code: CodeFile;
}

/** How a project was made: its parts in order, then the story. */
export interface Built {
  /** `mine` marks the parts Ankit worked on. */
  parts: { name: string; detail: string; mine: boolean }[];
  problem: string;
  did: string;
  changed: string;
}

export interface Project extends BasePage {
  meta: string;
  heading: string;
  text: string;
  /** Length of the project. Sets the size of its planet. */
  months: number;
  /** Colour of its planet. Keep it dark, since text sits on top. */
  tint: string;
  /** A light relative of the tint, for its diagram. */
  accent: string;
  built: Built;
}

/** Shown one at a time: scrolling flies forward from project to project. */
export interface ProjectsPage extends BasePage {
  kind: 'projects';
  projects: Project[];
}

export interface SkillsPage extends BasePage {
  kind: 'skills';
  heading: string;
  /** Strongest first in each group. */
  groups: { name: string; items: string[] }[];
}

export interface AboutPage extends BasePage {
  kind: 'about';
  heading: string;
  text: string;
  facts: { heading: string; items: { title: string; detail: string }[] }[];
}

export interface ContactPage extends BasePage {
  kind: 'contact';
  heading: string;
  text: string;
}

export type PortfolioPage = IntroPage | ProjectsPage | SkillsPage | AboutPage | ContactPage;

export const pages: PortfolioPage[] = [
  {
    kind: 'intro',
    id: 'intro',
    label: 'Intro',
    text: 'I build web platforms end to end: [React and TypeScript] screens, [Node.js APIs] and [serverless AWS] behind them. Today I [lead a team of 8].',
    code: {
      name: 'ankit.ts',
      source: `export const ankit = {
  company: "Infosys",
  base: "Indore, India",
  experience: "6+ years",
  built: ["trading", "education",
          "cloud management"],
  recognition: "5+ Spot Awards",
  available: true,
};`,
    },
  },
  {
    kind: 'projects',
    id: 'projects',
    label: 'Projects',
    projects: [
      {
        id: 'trading',
        months: 36,
        tint: '#4a2430',
        accent: '#f2a3a8',
        built: {
          parts: [
            { name: 'Shared components', detail: 'one structure for all', mine: true },
            { name: 'State patterns', detail: 'the same in every module', mine: true },
            { name: 'Four modules', detail: 'equity, options, funds', mine: true },
            { name: 'Loaded on demand', detail: 'only what is needed', mine: true },
          ],
          problem: 'It had to grow module by module without slowing down.',
          did: 'Set the structure first, then loaded code only when needed.',
          changed: '30–40% faster, 20–25% fewer defects, three modules live.',
        },
        label: 'Trading',
        meta: 'Infosys, Jan 2024 to now. Promoted to Team Lead',
        heading: 'Equity and funds order management',
        text: 'An order platform for [10,000+ people]. I designed its [frontend architecture] and now [lead the team].',
      },
      {
        id: 'xperimentor',
        months: 15,
        tint: '#33284d',
        accent: '#bba8f2',
        built: {
          parts: [
            { name: 'Learners', detail: '10,000+ users', mine: false },
            { name: 'Screens', detail: 'quizzes, courses, dashboards', mine: true },
            { name: 'APIs', detail: 'sign-in, users, content', mine: true },
            { name: 'Live features', detail: 'communication, analytics', mine: true },
          ],
          problem: 'Courses, quizzes and live features had to work as one.',
          did: 'Built reusable screens, and APIs for sign-in, users and content.',
          changed: 'Reusable parts cut development effort by 20–30%.',
        },
        label: 'Xperimentor',
        meta: 'Infosys, Oct 2022 to Dec 2023',
        heading: 'Xperimentor, an education platform',
        text: 'A learning platform where I worked [full stack], from the [quiz screens] to the [APIs] behind them.',
      },
      {
        id: 'blaze',
        months: 25,
        tint: '#1b4045',
        accent: '#7fcfd6',
        built: {
          parts: [
            { name: 'Cloud accounts', detail: '150+ connected', mine: false },
            { name: 'Data pipelines', detail: 'live and historical', mine: true },
            { name: 'Serverless APIs', detail: 'monitoring and tickets', mine: true },
            { name: 'React app', detail: 'dashboards, alerts, reports', mine: true },
          ],
          problem: 'Companies needed monitoring and tickets together.',
          did: 'Joined both in one React app on serverless APIs.',
          changed: '40+ enterprise clients and 2,000–3,000 users on one platform.',
        },
        label: 'Blaze CMP',
        meta: 'Blazeclan Technologies, Oct 2020 to Oct 2022',
        heading: 'Blaze CMP, multi\u2011cloud management',
        text: 'Cloud monitoring and tickets [in one place]. I [owned it end to end], from screens to data.',
      },
      {
        id: 'horizon',
        months: 5,
        tint: '#4a361c',
        accent: '#e6c98f',
        built: {
          parts: [
            { name: 'Everyone signs in', detail: 'one platform', mine: false },
            { name: 'Dashboards by role', detail: 'each sees their own', mine: true },
            { name: 'Shared components', detail: 'Ant Design', mine: true },
            { name: 'Loaded on demand', detail: 'split page by page', mine: true },
          ],
          problem: 'Each role needs something different from the same platform.',
          did: 'Built a dashboard for each role from shared components.',
          changed: 'Attendance, grading and assignments all work the same way.',
        },
        label: 'Horizon',
        meta: 'Blazeclan Technologies, Jun to Oct 2020',
        heading: 'Education Horizon Group',
        text: 'One platform that [changes with your role]. I built its [dashboards] in [React and TypeScript].',
      },
    ],
  },
  {
    kind: 'skills',
    id: 'skills',
    label: 'Skills',
    heading: 'Skills',
    groups: [
      { name: 'Languages', items: ['[TypeScript]', 'JavaScript (ES6+)'] },
      {
        name: 'Frontend',
        items: ['[React.js]', '[Next.js]', 'Redux Toolkit', 'React Query', 'Framer Motion', 'Vite', 'Storybook'],
      },
      { name: 'Styling', items: ['Tailwind CSS', 'Material UI', 'SCSS'] },
      {
        name: 'Backend',
        items: ['[Node.js]', 'Express.js', 'REST APIs', 'GraphQL', 'MongoDB', 'JWT', 'Microservices'],
      },
      {
        name: 'Cloud, AWS',
        items: ['[AWS Lambda]', 'API Gateway', 'S3', 'SQS', 'Cognito', 'EC2', 'CloudFormation', 'Serverless'],
      },
      { name: 'Testing', items: ['[Cypress]', 'Jest', 'React Testing Library'] },
      { name: 'Tools', items: ['[Docker]', 'Jenkins', 'Webpack', 'Figma'] },
    ],
  },
  {
    kind: 'about',
    id: 'about',
    label: 'About',
    heading: 'About me',
    text: 'I started at Blazeclan in 2020, building [cloud software]. Today I am a [team lead] at Infosys.',
    facts: [
      {
        heading: 'Recognition at Infosys',
        items: [
          { title: '[5+ Spot Awards]', detail: 'for performance and delivery' },
          { title: 'Best Performer', detail: 'multiple times, monthly and quarterly' },
          { title: 'Promoted', detail: 'to Senior Associate Consultant' },
        ],
      },
      {
        heading: 'Education',
        items: [
          {
            title: 'B.E., Information Technology',
            detail: 'Acropolis Institute of Technology and Research (RGPV), Indore, 2016 to 2020',
          },
        ],
      },
    ],
  },
  {
    kind: 'contact',
    id: 'contact',
    label: 'Contact',
    heading: 'Have something to [build]?',
    text: 'Open to [full-time roles]. Based in [Indore, India].',
  },
];

/** Every place the rocket can stop, in order. Each project is its own stop. */
export const stops = pages.flatMap((page) =>
  page.kind === 'projects'
    ? page.projects.map(({ id, label }) => ({ id, label, project: true }))
    : [{ id: page.id, label: page.label, project: false }],
);

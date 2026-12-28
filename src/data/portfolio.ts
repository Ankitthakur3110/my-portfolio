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

export interface Project extends BasePage {
  meta: string;
  heading: string;
  text: string;
  code: CodeFile;
  /** Length of the project. Sets the size of its planet. */
  months: number;
  /** Colour of its planet. Keep it dark, since text sits on top. */
  tint: string;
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
  recognition: { heading: string; items: { title: string; detail: string }[] };
  code: CodeFile;
}

export interface ContactPage extends BasePage {
  kind: 'contact';
  heading: string;
  text: string;
}

export type PortfolioPage = IntroPage | ProjectsPage | SkillsPage | ContactPage;

export const pages: PortfolioPage[] = [
  {
    kind: 'intro',
    id: 'intro',
    label: 'Intro',
    text: 'I build web platforms end to end: [React and TypeScript] interfaces, [Node.js APIs] and [serverless AWS] backends. I [lead a team of 8] on a trading platform for [10,000+ people].',
    code: {
      name: 'ankit.ts',
      source: `export const ankit = {
  company: "Infosys",
  base: "Indore, India",
  experience: "6+ years",
  built: {
    trading: "frontend architecture",
    education: "frontend + backend APIs",
    cloud: "end to end, serverless",
  },
  speed: "up 30–40%",
  defects: "down 20–25%",
  recognition: "5+ Spot Awards",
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
        label: 'Trading',
        meta: 'Infosys, Jan 2024 to now. Promoted to Team Lead',
        heading: 'Equity and funds order management',
        text: 'I designed the [frontend architecture] of a BOFA trading platform, shipped [3 modules end to end] and now lead the fourth, [mutual funds]. My team of 8 made it [30–40% faster] for [10,000+ people] and cut production defects by [20–25%].',
        code: {
          name: 'trading-platform.ts',
          source: `export const modules = {
  internationalEquity: "shipped",
  domesticEquity: "shipped",
  optionsTrading: "shipped",
  mutualFunds: "in progress",
};

// where the 30–40% came from
export const speed = [
  "lazy loading",
  "code splitting",
  "optimized rendering",
];`,
        },
      },
      {
        id: 'xperimentor',
        months: 15,
        tint: '#33284d',
        label: 'Xperimentor',
        meta: 'Infosys, Oct 2022 to Dec 2023',
        heading: 'Xperimentor, an education platform',
        text: 'I worked [full stack] on a platform for [10,000+ users]. I designed and built the [backend APIs] for sign-in, user management and content delivery, and my [reusable components] cut development effort by [20–30%].',
        code: {
          name: 'xperimentor.ts',
          source: `export const features = [
  "quizzes",
  "course management",
  "dashboards",
  "real-time communication",
  "analytics",
];`,
        },
      },
      {
        id: 'blaze',
        months: 25,
        tint: '#1b4045',
        label: 'Blaze CMP',
        meta: 'Blazeclan Technologies, Oct 2020 to Oct 2022',
        heading: 'Blaze CMP, multi\u2011cloud management',
        text: 'Companies use it to monitor their cloud accounts and handle tickets in one place. I [owned it end to end] for [40+ enterprise clients] and [2,000–3,000 users], with a [React and TypeScript] interface on a [serverless] backend.',
        code: {
          name: 'blaze-cmp.ts',
          source: `export const built = {
  interface: [
    "dashboards",
    "alerting",
    "consolidated reports",
  ],
  backend: "serverless APIs",
  data: "ETL pipelines",
  analytics: "live + historical",
  cloudAccounts: "150+",
};`,
        },
      },
      {
        id: 'horizon',
        months: 5,
        tint: '#4a361c',
        label: 'Horizon',
        meta: 'Blazeclan Technologies, Jun to Oct 2020',
        heading: 'Education Horizon Group',
        text: 'An education platform where I built [role-based dashboards] in [React and TypeScript], then sped them up with [lazy loading], code splitting and memoization.',
        code: {
          name: 'horizon.ts',
          source: `export const dashboards = {
  access: "role-based",
  components: "Ant Design",
  covers: [
    "assignments",
    "attendance",
    "grading",
    "notifications",
  ],
};`,
        },
      },
    ],
  },
  {
    kind: 'skills',
    id: 'skills',
    label: 'Skills',
    heading: 'Skills',
    groups: [
      { name: 'Languages', items: ['[TypeScript]', 'JavaScript (ES6+)', 'HTML5', 'CSS3'] },
      {
        name: 'Frontend',
        items: ['[React.js]', '[Next.js]', 'Redux Toolkit', 'React Query', 'Framer Motion', 'Vite', 'Storybook'],
      },
      { name: 'Styling', items: ['Tailwind CSS', 'Material UI', 'Bootstrap', 'SCSS'] },
      {
        name: 'Backend',
        items: ['[Node.js]', 'Express.js', 'REST APIs', 'GraphQL', 'MongoDB', 'JWT', 'Microservices'],
      },
      {
        name: 'Cloud, AWS',
        items: ['[AWS Lambda]', 'API Gateway', 'S3', 'SQS', 'Cognito', 'EC2', 'CloudFormation', 'Serverless'],
      },
      { name: 'Testing', items: ['[Cypress]', 'Jest', 'React Testing Library'] },
      { name: 'Tools', items: ['[Docker]', 'Git', 'GitHub', 'Jenkins', 'Jira', 'Postman', 'Figma', 'Webpack'] },
    ],
    recognition: {
      heading: 'Recognition at Infosys',
      items: [
        { title: '[5+ Spot Awards]', detail: 'for performance and delivery' },
        { title: 'Best Performer', detail: 'multiple times, monthly and quarterly' },
        { title: 'Promoted', detail: 'to Senior Associate Consultant' },
      ],
    },
    code: {
      name: 'education.md',
      source: `B.E., Information Technology
Acropolis Institute of Technology
and Research (RGPV), Indore
Aug 2016 to Jun 2020
CGPA 7.68 out of 10`,
    },
  },
  {
    kind: 'contact',
    id: 'contact',
    label: 'Contact',
    heading: 'Hiring for a [frontend-heavy] role?',
    text: 'I am open to [full-time roles]. Based in [Indore, India].',
  },
];

/** Every place the rocket can stop, in order. Each project is its own stop. */
export const stops = pages.flatMap((page) =>
  page.kind === 'projects'
    ? page.projects.map(({ id, label }) => ({ id, label, project: true }))
    : [{ id: page.id, label: page.label, project: false }],
);

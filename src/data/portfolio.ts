// All site content lives here. In `text` and `heading`, wrap a phrase in
// [square brackets] to make it a key word that the rocket circles.

export const profile = {
  name: 'Ankit Thakur',
  title: 'Senior Software Developer',
  description:
    'Senior software developer in Indore, India, with 6+ years of experience building scalable web applications with React, Next.js and TypeScript.',
  status: 'Available for opportunities',
  email: 'ankitthakur3110@gmail.com',
  phone: '+91 8602378248',
  linkedin: 'https://linkedin.com/in/ankit-thakur-4b4bb2160',
  github: 'https://github.com/ankitthakur3110',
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
  groups: { name: string; items: string[] }[];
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
    text: 'Senior software developer. I build [scalable frontend systems] with [React], [Next.js] and [TypeScript], and I [lead a team of 8].',
    code: {
      name: 'ankit.ts',
      source: `export const ankit = {
  role: "Senior Software Developer",
  company: "Infosys",
  base: "Indore, India",
  experience: "6+ years",
  stack: [
    "React", "Next.js", "TypeScript",
  ],
  leads: 8,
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
        label: 'Trading',
        meta: 'Infosys, January 2024 to now',
        heading: 'Equity and funds order management',
        text: 'I [lead 8 frontend developers] on a BOFA trading platform used by [10,000+ people]. I set its [frontend architecture], made it [30–40% faster] and cut production defects by [20–25%].',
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
];

export const quality = [
  "coding standards",
  "code reviews",
];`,
        },
      },
      {
        id: 'xperimentor',
        months: 15,
        tint: '#33284d',
        label: 'Xperimentor',
        meta: 'Infosys, October 2022 to December 2023',
        heading: 'Xperimentor, an education platform',
        text: 'I built full-stack features for [10,000+ users]: quizzes, course management, [dashboards] and [real-time communication]. My [reusable components] cut development effort by [20–30%].',
        code: {
          name: 'xperimentor.ts',
          source: `export const frontend = [
  "quizzes",
  "course management",
  "dashboards",
  "real-time communication",
];

export const api = [
  "authentication",
  "user management",
  "content delivery",
];

export const analytics = true;`,
        },
      },
      {
        id: 'blaze',
        months: 25,
        tint: '#1b4045',
        label: 'Blaze CMP',
        meta: 'Blazeclan Technologies, October 2020 to October 2022',
        heading: 'Blaze CMP, multi\u2011cloud management',
        text: 'I [owned it end to end]: one platform joining monitoring and ticketing for [40+ enterprise clients], [150+ cloud accounts] and 2,000–3,000 active users, on a [serverless] backend with [ETL pipelines].',
        code: {
          name: 'blaze-cmp.ts',
          source: `export const platform = {
  clients: "40+",
  cloudAccounts: "150+",
  activeUsers: "2,000–3,000",
};

export const built = {
  ui: ["dashboards", "alerting",
       "consolidated reports"],
  backend: "serverless APIs",
  data: "real-time + historical",
};`,
        },
      },
      {
        id: 'horizon',
        months: 5,
        tint: '#4a361c',
        label: 'EHG',
        meta: 'Blazeclan Technologies, June to October 2020',
        heading: 'Education Horizon Group',
        text: 'I built [role-based dashboards] in [React and TypeScript] for [assignments, attendance and grading], and tuned them with [lazy loading], code splitting and memoization.',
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
};

export const speed = [
  "lazy loading",
  "code splitting",
  "memoization",
];`,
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
      { name: 'Languages', items: ['JavaScript (ES6+)', '[TypeScript]', 'HTML5', 'CSS3'] },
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
      { name: 'Testing', items: ['Jest', 'React Testing Library', '[Cypress]'] },
      { name: 'Tools', items: ['Git', 'GitHub', '[Docker]', 'Jenkins', 'Jira', 'Postman', 'Figma', 'Webpack'] },
    ],
    code: {
      name: 'background.md',
      source: `# Recognition at Infosys
5+ Spot Awards for performance
Best Performer, multiple times
Promoted to Senior Associate
Consultant

# Education
B.E., Information Technology
Acropolis Institute of Technology
and Research (RGPV), Indore
August 2016 to June 2020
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

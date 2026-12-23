// All site content lives here.

export const profile = {
  name: 'Ankit Thakur',
  title: 'Senior Software Developer',
  description:
    'Senior software developer in Indore, India, with 6+ years of experience building scalable web applications with React, Next.js and TypeScript.',
  intro:
    'Senior software developer in Indore, India. I build large React, Next.js and TypeScript applications, and lead the frontend team behind a trading platform used by 10,000+ people.',
  status: 'Available for opportunities',
  address: 'Indore, Madhya Pradesh, India',
  email: 'ankitthakur3110@gmail.com',
  phone: '+91 8602378248',
  linkedin: 'https://linkedin.com/in/ankit-thakur-4b4bb2160',
  github: 'https://github.com/ankitthakur3110',
};

export const contactLinks = [
  { label: 'Email me', href: `mailto:${profile.email}` },
  { label: profile.phone, href: `tel:${profile.phone.replace(/\s/g, '')}` },
  { label: 'LinkedIn', href: profile.linkedin },
  { label: 'GitHub', href: profile.github },
];

export interface Chapter {
  id: string;
  period: string;
  title: string;
  meta: string;
  /** Shown under the chapter's marble machine. */
  caption: string;
  numbers: { value: string; label: string }[];
  points: string[];
}

/** Work and education, newest first. */
export const chapters: Chapter[] = [
  {
    id: 'trading',
    period: 'January 2024 to now',
    title: 'Equity and funds order management',
    meta: 'Team lead for BOFA at Infosys, Indore. Senior Associate Consultant.',
    caption: 'Eight marbles for the eight developers on my team.',
    numbers: [
      { value: '30–40%', label: 'faster application performance' },
      { value: '20–25%', label: 'fewer production defects' },
      { value: '8', label: 'frontend developers led and mentored' },
    ],
    points: [
      'Architected the frontend system: component architecture, state management patterns and modular structure.',
      'Delivered three production modules end to end: International Equity, Domestic Equity and Options Trading. Now leading Mutual Funds.',
      'Gained the speed through lazy loading, code splitting and better rendering strategies.',
      'Set the coding standards and ran the code reviews that brought defects down.',
    ],
  },
  {
    id: 'xperimentor',
    period: 'October 2022 to December 2023',
    title: 'Xperimentor, an education platform',
    meta: 'Full-stack features at Infosys, Indore.',
    caption: 'Every learner takes a different path.',
    numbers: [
      { value: '10,000+', label: 'users on the platform' },
      { value: '20–30%', label: 'less development effort through reusable components' },
    ],
    points: [
      'Built quizzes, course management, dashboards and real-time communication.',
      'Designed and developed backend APIs for authentication, user management and content delivery.',
      'Added real-time features and analytics tracking.',
    ],
  },
  {
    id: 'blaze',
    period: 'October 2020 to October 2022',
    title: 'Blaze CMP, multi\u2011cloud management',
    meta: 'Cloud Application Developer at Blazeclan Technologies, Pune.',
    caption: 'Many clouds, one dashboard.',
    numbers: [
      { value: '40+', label: 'enterprise clients' },
      { value: '150+', label: 'cloud accounts' },
      { value: '2–3K', label: 'active users' },
    ],
    points: [
      'Owned end-to-end development of a SaaS platform that joins monitoring and ticketing systems.',
      'Built complex dashboards, alerting and consolidated reporting in React and TypeScript.',
      'Designed backend services and APIs within a serverless architecture.',
      'Maintained ETL pipelines that turn large-scale cloud data into real-time and historical analytics.',
    ],
  },
  {
    id: 'ehg',
    period: 'June to October 2020',
    title: 'Education Horizon Group',
    meta: 'Frontend work at Blazeclan Technologies, Pune.',
    caption: 'Five balls for a five-month project.',
    numbers: [],
    points: [
      'Built role-based dashboards in React and TypeScript with efficient state management.',
      'Created Ant Design interfaces for assignments, attendance, grading and notifications.',
      'Tuned performance with lazy loading, code splitting and memoization.',
    ],
  },
  {
    id: 'degree',
    period: 'August 2016 to June 2020',
    title: 'B.E. in Information Technology',
    meta: 'Acropolis Institute of Technology and Research (RGPV), Indore.',
    caption: 'Four years, one step at a time.',
    numbers: [{ value: '7.68', label: 'CGPA out of 10' }],
    points: [
      'Started at Blazeclan in January 2020, before the degree finished that June.',
    ],
  },
];

export const skills = [
  { name: 'Languages', items: 'JavaScript (ES6+), TypeScript, HTML5, CSS3' },
  { name: 'Frontend', items: 'React.js, Next.js, Redux Toolkit, React Query, Framer Motion, Vite, Storybook' },
  { name: 'Styling', items: 'Tailwind CSS, Material UI, Bootstrap, SCSS' },
  { name: 'Backend', items: 'Node.js, Express.js, REST APIs, GraphQL, MongoDB, JWT, Microservices' },
  { name: 'Cloud, AWS', items: 'Lambda, API Gateway, S3, SQS, Cognito, EC2, CloudFormation, Serverless' },
  { name: 'Testing', items: 'Jest, React Testing Library, Cypress' },
  { name: 'Tools', items: 'Git, GitHub, Docker, Jenkins, Jira, Postman, Figma, Webpack' },
];

export const recognition = [
  '5+ Spot Awards at Infosys for exceptional performance and consistent delivery',
  'Named Best Performer multiple times, both quarterly and monthly',
  'Promoted from Associate Consultant to Senior Associate Consultant for technical leadership and impact',
];

export const sectionLinks = [
  { label: 'Work', href: '#trading' },
  { label: 'Degree', href: '#degree' },
  { label: 'Skills', href: '#skills' },
  { label: 'Recognition', href: '#recognition' },
  { label: 'Contact', href: '#contact' },
];

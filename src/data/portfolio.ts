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
  /** Short name, for tight spaces. */
  label: string;
  period: string;
  title: string;
  meta: string;
  /** One line, for previews. */
  summary: string;
  /** How long it took. */
  months: number;
  numbers: { value: string; label: string }[];
  points: string[];
}

/** Work and education, newest first. */
export const chapters: Chapter[] = [
  {
    id: 'trading',
    label: 'Trading platform',
    period: '2024 to now',
    title: 'Equity and funds order management',
    meta: 'Team lead for BOFA at Infosys, Indore. Senior Associate Consultant.',
    summary: 'Leading 8 frontend developers at Infosys. Three modules shipped, a fourth under way.',
    months: 36,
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
    label: 'Xperimentor',
    period: '2022 to 2023',
    title: 'Xperimentor, an education platform',
    meta: 'Full-stack features at Infosys, Indore.',
    summary: 'Full-stack features for an education platform with 10,000+ users.',
    months: 15,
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
    label: 'Blaze CMP',
    period: '2020 to 2022',
    title: 'Blaze CMP, multi\u2011cloud management',
    meta: 'Cloud Application Developer at Blazeclan Technologies, Pune.',
    summary: 'A multi-cloud platform for 40+ enterprise clients, owned end to end.',
    months: 25,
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
    label: 'EHG',
    period: 'June to October 2020',
    title: 'Education Horizon Group',
    meta: 'Frontend work at Blazeclan Technologies, Pune.',
    summary: 'Role-based dashboards in React and TypeScript.',
    months: 5,
    numbers: [],
    points: [
      'Built role-based dashboards in React and TypeScript with efficient state management.',
      'Created Ant Design interfaces for assignments, attendance, grading and notifications.',
      'Tuned performance with lazy loading, code splitting and memoization.',
    ],
  },
  {
    id: 'degree',
    label: 'B.E. degree',
    period: '2016 to 2020',
    title: 'B.E. in Information Technology',
    meta: 'Acropolis Institute of Technology and Research (RGPV), Indore.',
    summary: 'Acropolis Institute of Technology and Research, Indore.',
    months: 47,
    numbers: [],
    points: [
      'Graduated with a CGPA of 7.68 out of 10.',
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

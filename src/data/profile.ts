import { config } from '../config';

export const profile = {
  name: 'Neelabh Sharma',
  initials: 'NS',
  title: 'Full Stack Engineer | AI/ML Practitioner | Systems Engineering',
  roles: ['Full Stack Engineer', 'AI/ML Practitioner', 'Systems Engineering'],
  intro:
    'Software engineer who has shipped production REST APIs, CI/CD pipelines and React front-ends, now pursuing an M.Tech in Industrial Engineering & Data Analytics at NIT Jalandhar and working at the intersection of software systems, machine learning and optimization.',
  summary: [
    'I build software end to end — from React and TypeScript interfaces to Node.js services, databases and the pipelines that ship them.',
    'At Eduspheria I developed REST APIs with Node.js and Express that handled 30,000+ requests a month, tuned database queries and connection pooling, and moved deployments to Docker with GitHub Actions CI/CD, cutting deployment time by roughly 70%.',
    'Today my focus is applied AI: retrieval-augmented generation, LLM-based systems, deep learning and reinforcement learning — including research on sustainable multi-echelon inventory optimization.',
  ],
  links: {
    github: 'https://github.com/Neelabh-Sharma',
    linkedin: 'https://linkedin.com/in/-neelabh-sharma',
    portfolio: 'https://neelabhsharma20.netlify.app',
  },
  get email() {
    return config.contactEmail;
  },
};

export const education = [
  {
    degree: 'M.Tech, Industrial Engineering & Data Analytics',
    school: 'Dr. B. R. Ambedkar National Institute of Technology, Jalandhar',
    short: 'NIT Jalandhar',
    period: '2025 – 2027 (Expected)',
    status: 'In progress',
  },
];

export const achievements = [
  { title: 'GATE 2025 Qualified', detail: 'Computer Science & Information Technology', year: '2025' },
];

export const experience = [
  {
    role: 'Software Developer',
    company: 'Eduspheria Pvt. Ltd.',
    period: 'July 2023 – January 2025',
    start: '2023-07',
    end: '2025-01',
    points: [
      'Developed scalable REST APIs using Node.js and Express.',
      'Managed 30,000+ monthly API requests.',
      'Optimized database queries and connection pooling.',
      'Implemented Docker-based deployment and GitHub Actions CI/CD.',
      'Reduced deployment time by approximately 70%.',
      'Built responsive applications using React and TypeScript.',
      'Worked with AWS EC2, MongoDB, MySQL, Redis and JWT authentication.',
    ],
    stack: ['Node.js', 'Express', 'React', 'TypeScript', 'Docker', 'GitHub Actions', 'AWS EC2', 'MongoDB', 'MySQL', 'Redis', 'JWT'],
  },
];

export type SkillGroupId = 'programming' | 'frontend' | 'backend' | 'aiml' | 'databases' | 'devops';

export const skills: { id: SkillGroupId; label: string; items: string[] }[] = [
  { id: 'programming', label: 'Programming', items: ['C++', 'Python', 'JavaScript', 'TypeScript', 'SQL', 'Shell Scripting'] },
  { id: 'frontend', label: 'Frontend', items: ['React.js', 'HTML5', 'CSS3', 'Tailwind CSS', 'TypeScript'] },
  { id: 'backend', label: 'Backend', items: ['Node.js', 'Express.js', 'Flask', 'REST APIs', 'JWT', 'GraphQL'] },
  {
    id: 'aiml',
    label: 'AI / ML',
    items: ['Machine Learning', 'Deep Learning', 'PyTorch', 'TensorFlow', 'Scikit-learn', 'NLP', 'RAG', 'LLMs', 'Reinforcement Learning', 'SFT and RLHF'],
  },
  { id: 'databases', label: 'Databases', items: ['MongoDB', 'MySQL', 'PostgreSQL', 'Redis'] },
  { id: 'devops', label: 'DevOps & Cloud', items: ['Docker', 'Git', 'GitHub Actions', 'AWS EC2', 'Linux', 'Nginx'] },
];

export const specializations = [
  {
    id: 'fullstack',
    label: 'Full Stack Engineering',
    drive: 'C:',
    blurb: 'React + TypeScript front-ends backed by Node.js/Express services, REST & GraphQL APIs and JWT auth.',
    tech: ['React.js', 'TypeScript', 'Node.js', 'Express.js', 'REST APIs', 'GraphQL', 'Tailwind CSS'],
  },
  {
    id: 'aiml',
    label: 'AI / ML',
    drive: 'D:',
    blurb: 'Machine learning, deep learning, NLP, RAG and LLM systems; reinforcement learning for decision-making.',
    tech: ['PyTorch', 'TensorFlow', 'Scikit-learn', 'RAG', 'LLMs', 'Reinforcement Learning', 'SFT and RLHF'],
  },
  {
    id: 'systems',
    label: 'Systems & DevOps',
    drive: 'E:',
    blurb: 'Containerised deployments, CI/CD automation, Linux servers and data stores tuned for production load.',
    tech: ['Docker', 'GitHub Actions', 'AWS EC2', 'Linux', 'Nginx', 'Redis', 'PostgreSQL'],
  },
];

export const interests = [
  { title: 'Applied AI systems', body: 'LLM applications, retrieval-augmented generation and multi-agent architectures that solve concrete problems.' },
  { title: 'Software engineering', body: 'Reliable APIs, clean front-end architecture and automated delivery pipelines.' },
  { title: 'Optimization & decision-making', body: 'Reinforcement learning and data analytics for supply-chain and inventory decisions, including sustainability-aware objectives.' },
];

/** Principles drawn from the work above. Edit freely — this is written in Neelabh's voice. */
export const philosophy = [
  { title: 'Measure, then optimize', body: 'Query tuning and connection pooling start with knowing where the time actually goes.' },
  { title: 'Automate the path to production', body: 'Containers and CI/CD turn deployment from an event into a routine — and give the time back to building.' },
  { title: 'Ship the whole system', body: 'A model or an API only matters once it is usable — the interface, the data layer and the deployment count too.' },
  { title: 'Explainable over magical', body: 'Decision-support systems should show their reasoning, especially when they guide real operations.' },
];

export const timeline = [
  { date: 'Jul 2023', title: 'Software Developer, Eduspheria Pvt. Ltd.', body: 'Started building production REST APIs, React front-ends and deployment pipelines.', kind: 'work' as const },
  { date: 'Jan 2025', title: 'Completed role at Eduspheria', body: 'Left after ~1.5 years with Docker + GitHub Actions CI/CD in place and deployment time down ~70%.', kind: 'work' as const },
  { date: '2025', title: 'GATE 2025 — Qualified (CS)', body: 'Qualified the Graduate Aptitude Test in Engineering in Computer Science.', kind: 'award' as const },
  { date: '2025', title: 'M.Tech begins — NIT Jalandhar', body: 'Industrial Engineering & Data Analytics at Dr. B. R. Ambedkar NIT Jalandhar.', kind: 'edu' as const },
  { date: '2027', title: 'M.Tech completion (expected)', body: 'Expected graduation.', kind: 'edu' as const },
];

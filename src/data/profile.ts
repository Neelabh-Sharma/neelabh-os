import { config } from '../config';

export const profile = {
  name: 'Neelabh Sharma',
  initials: 'NS',
  title: 'Full Stack Engineer | AI/ML Practitioner | Systems Engineering',
  roles: ['Full Stack Engineer', 'AI/ML Practitioner', 'Systems Engineering'],
  intro:
    'Software and AI engineer with 2+ years shipping production systems — REST APIs serving 30,000+ monthly requests, a customer app used by 50,000+ active users, and Docker/AWS CI/CD that cut deployment time by 70%. M.Tech candidate in Industrial Engineering & Data Analytics at NIT Jalandhar.',
  summary: [
    'I build software end to end: Node.js and Python (FastAPI, Flask) backends, React and TypeScript interfaces, SQL and NoSQL data layers, and the CI/CD pipelines that ship them.',
    'At Eduspheria I owned REST APIs serving 30,000+ monthly requests, kept them fast with SQL query optimisation and connection pooling, and cut deployment time by 70% with GitHub Actions and Docker on AWS EC2. Before that, at Alishu InfoTech, I delivered a customer-facing app used by 50,000+ active users.',
    'My focus now is AI agents: LLM agents with tool calling, RAG-style retrieval, persistent memory and multi-model fallback. At Ethara AI I evaluated and ranked LLM outputs for accuracy, reasoning and safety, generating RLHF preference data.',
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

export const education: { degree: string; school: string; short: string; period: string; status: string; grade?: string }[] = [
  {
    degree: 'M.Tech, Industrial Engineering & Data Analytics',
    school: 'Dr. B. R. Ambedkar National Institute of Technology, Jalandhar',
    short: 'NIT Jalandhar',
    period: 'July 2025 – June 2027 (Expected)',
    status: 'In progress',
    grade: 'CGPA 8.55',
  },
  {
    degree: 'MCA, Master of Computer Applications',
    school: 'Chandigarh University, Mohali',
    short: 'Chandigarh University',
    period: 'July 2023 – June 2025',
    status: 'Completed',
    grade: 'CGPA 8.45',
  },
];

export const achievements = [
  { title: 'GATE 2025 Qualified', detail: 'Computer Science — merit-based M.Tech admission to NIT Jalandhar', year: '2025' },
  { title: '500+ DSA problems solved', detail: 'LeetCode and competitive programming', year: 'Ongoing' },
  { title: 'Full Stack Web Development certification', detail: 'Coding Ninjas', year: 'Certification' },
  { title: 'Finalist, National Aptitude Challenge', detail: 'National-level aptitude competition', year: 'Award' },
];

export const experience = [
  {
    role: 'LLM Associate – Post Trainee',
    company: 'Ethara AI',
    period: 'July 2026 – November 2026',
    start: '2026-07',
    end: '2026-11',
    points: [
      'Evaluated LLM outputs for accuracy, reasoning quality and safety, designing prompts and evaluation criteria that surfaced failure modes and edge cases and improved response consistency.',
      'Generated RLHF preference data for model training by ranking LLM responses on accuracy, reasoning, helpfulness and safety, each backed by a written rationale.',
    ],
    stack: ['LLM evaluation', 'RLHF', 'Prompt engineering'],
  },
  {
    role: 'Senior Software Developer',
    company: 'Eduspheria Private Limited',
    period: 'July 2023 – January 2025',
    start: '2023-07',
    end: '2025-01',
    points: [
      'Owned REST APIs (Node.js, Express.js) serving 30,000+ monthly requests, keeping them reliable through SQL query optimisation and connection pooling.',
      'Cut deployment time by 70% by building CI/CD with GitHub Actions and Docker; deployed microservices on AWS EC2 so high-traffic components scale independently.',
      'Secured all API services with JWT authentication.',
      'Built responsive applications using React and TypeScript.',
      'Ran code reviews and shipped monthly production releases in Agile sprints with frontend and QA teams.',
    ],
    stack: ['Node.js', 'Express', 'React', 'TypeScript', 'Docker', 'GitHub Actions', 'AWS EC2', 'MongoDB', 'MySQL', 'Redis', 'JWT'],
  },
  {
    role: 'Software Developer',
    company: 'Alishu InfoTech',
    period: 'July 2022 – June 2023',
    start: '2022-07',
    end: '2023-06',
    points: [
      'Delivered 2 products end to end, including a customer-facing app serving 50,000+ active users and an admin dashboard with role-based access control.',
      'Built REST APIs on MySQL and MongoDB powering real-time reporting.',
      'Integrated OAuth2/JWT authentication with token refresh and session management.',
    ],
    stack: ['REST APIs', 'MySQL', 'MongoDB', 'OAuth2', 'JWT'],
  },
];

export type SkillGroupId = 'programming' | 'frontend' | 'backend' | 'aiml' | 'databases' | 'devops';

export const skills: { id: SkillGroupId; label: string; items: string[] }[] = [
  { id: 'programming', label: 'Programming', items: ['Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'SQL', 'Shell Scripting'] },
  { id: 'frontend', label: 'Frontend', items: ['React.js', 'HTML5', 'CSS3', 'Tailwind CSS', 'TypeScript'] },
  { id: 'backend', label: 'Backend', items: ['Node.js', 'Express.js', 'FastAPI', 'Flask', 'REST APIs', 'Microservices', 'JWT', 'OAuth2', 'Rate limiting', 'GraphQL'] },
  {
    id: 'aiml',
    label: 'AI / ML',
    items: ['LLM agents', 'Multi-agent orchestration', 'Tool / function calling', 'RAG', 'Prompt engineering', 'LLM evaluation', 'SFT and RLHF', 'LangChain', 'Machine Learning', 'Deep Learning', 'PyTorch', 'TensorFlow', 'Scikit-learn', 'NLP', 'Reinforcement Learning'],
  },
  { id: 'databases', label: 'Databases', items: ['MongoDB', 'MySQL', 'PostgreSQL', 'Redis'] },
  { id: 'devops', label: 'DevOps & Cloud', items: ['Docker', 'Git', 'GitHub Actions', 'AWS EC2', 'CI/CD', 'Linux', 'Nginx', 'Postman'] },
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
    blurb: 'LLM agents with tool calling, RAG and memory; LLM evaluation and RLHF; machine learning, deep learning and reinforcement learning.',
    tech: ['LLM agents', 'Tool calling', 'RAG', 'LLM evaluation', 'RLHF', 'PyTorch', 'Reinforcement Learning'],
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
  { date: 'Jul 2022', title: 'Software Developer, Alishu InfoTech', body: 'Delivered 2 products end to end, including a customer app used by 50,000+ active users.', kind: 'work' as const },
  { date: 'Jul 2023', title: 'Senior Software Developer, Eduspheria', body: 'Owned REST APIs serving 30,000+ monthly requests; built CI/CD that cut deployment time by 70%.', kind: 'work' as const },
  { date: 'Jul 2023', title: 'MCA begins — Chandigarh University', body: 'Master of Computer Applications, completed June 2025 with CGPA 8.45.', kind: 'edu' as const },
  { date: '2025', title: 'GATE 2025 — Qualified (CS)', body: 'Merit-based admission to the M.Tech programme at NIT Jalandhar.', kind: 'award' as const },
  { date: 'Jul 2025', title: 'M.Tech begins — NIT Jalandhar', body: 'Industrial Engineering & Data Analytics; CGPA 8.55.', kind: 'edu' as const },
  { date: 'Jul 2026', title: 'LLM Associate – Post Trainee, Ethara AI', body: 'Evaluated LLM outputs and generated RLHF preference data (until November 2026).', kind: 'work' as const },
  { date: 'Jun 2027', title: 'M.Tech completion (expected)', body: 'Expected graduation.', kind: 'edu' as const },
];

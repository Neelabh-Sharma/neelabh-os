import { profile } from './profile';

export type ProjectCategory = 'AI/ML' | 'Full Stack' | 'Backend' | 'Research';

export interface Project {
  id: string;
  name: string;
  tagline: string;
  description: string;
  categories: ProjectCategory[];
  tech: string[];
  highlights: string[];
  /** Exact repository URL. Leave undefined to link to a search of the GitHub profile instead. */
  repo?: string;
  /** Live demo URL, only if one exists. */
  demo?: string;
  metric?: { label: string; value: string };
  accent: string;
}

export const projects: Project[] = [
  {
    id: 'socrativemind',
    name: 'SocrativeMind',
    tagline: 'AI-powered interview preparation platform',
    description:
      'An interview-preparation platform where AI agents run practice interviews. A Flask backend orchestrates Llama 3 (served via Groq) and Gemini, grounds questions and feedback with retrieval-augmented generation, and supports spoken answers through speech processing.',
    categories: ['AI/ML', 'Full Stack', 'Backend'],
    tech: ['Flask', 'Groq / Llama 3', 'Gemini', 'RAG', 'Speech processing', 'Multi-agent architecture'],
    highlights: [
      'Multi-agent architecture coordinating LLMs for the interview flow.',
      'RAG pipeline grounds questions and feedback in retrieved context.',
      'Speech processing for voice-based practice answers.',
      'Two LLM providers (Groq-hosted Llama 3 and Gemini) behind one Flask service.',
    ],
    accent: '#8b5cf6',
  },
  {
    id: 'teamsync',
    name: 'TeamSync',
    tagline: 'Multi-tenant B2B project management platform',
    description:
      'A multi-tenant project-management platform for B2B teams: a React front-end on a Node.js/Express API, MongoDB and MySQL for data, Redis for caching, containerised with Docker and deployed on AWS.',
    categories: ['Full Stack', 'Backend'],
    tech: ['React', 'Node.js', 'Express', 'MongoDB', 'MySQL', 'Redis', 'Docker', 'AWS'],
    highlights: [
      'Multi-tenant architecture for separate organisations on one platform.',
      'Polyglot persistence: MongoDB and MySQL, with Redis as the caching layer.',
      'Dockerised services deployed to AWS.',
    ],
    accent: '#3b82f6',
  },
  {
    id: 'ml-classification',
    name: 'Machine Learning Classification',
    tagline: 'Classical ML model comparison and tuning',
    description:
      'A supervised classification study comparing Random Forest, SVM and XGBoost, with hyperparameters tuned through GridSearchCV.',
    categories: ['AI/ML'],
    tech: ['Python', 'Scikit-learn', 'Random Forest', 'SVM', 'XGBoost', 'GridSearchCV'],
    highlights: ['Compared three model families on the same task.', 'Systematic hyperparameter search with GridSearchCV.', 'Approximately 88% accuracy.'],
    metric: { label: 'Accuracy', value: '~88%' },
    accent: '#10b981',
  },
  {
    id: 'cifar10',
    name: 'CIFAR-10 Image Classification',
    tagline: 'Convolutional neural network for 10-class image recognition',
    description: 'A convolutional neural network trained to classify the 10 object classes of the CIFAR-10 dataset, built with TensorFlow / PyTorch.',
    categories: ['AI/ML'],
    tech: ['CNN', 'TensorFlow', 'PyTorch', 'Python', 'Deep Learning'],
    highlights: ['CNN architecture for 32×32 colour images across 10 classes.', 'Approximately 92% accuracy.'],
    metric: { label: 'Accuracy', value: '~92%' },
    accent: '#f59e0b',
  },
  {
    id: 'inventory-drl',
    name: 'Sustainable Multi-Echelon Inventory Optimization',
    tagline: 'Deep RL + LLM decision support for supply chains',
    description:
      'Research on inventory decisions across a multi-echelon supply chain using deep reinforcement learning, with LLM-assisted decision support and explainable AI so planners can see why a policy recommends an action — and with carbon-aware, sustainability-focused objectives.',
    categories: ['Research', 'AI/ML'],
    tech: ['Deep Reinforcement Learning', 'LLMs', 'Explainable AI', 'Supply chain optimization', 'Python'],
    highlights: [
      'Deep RL policies for multi-echelon inventory control.',
      'LLM-assisted decision support layered on the learned policy.',
      'Explainability so recommendations can be inspected and trusted.',
      'Sustainability and carbon-aware decision-making built into the objective.',
    ],
    accent: '#14b8a6',
  },
];

export const projectCategories: ProjectCategory[] = ['AI/ML', 'Full Stack', 'Backend', 'Research'];

export function projectRepoLink(p: Project) {
  if (p.repo) return { href: p.repo, label: 'Repository' };
  const q = encodeURIComponent(p.name.split(' ')[0]);
  return { href: `${profile.links.github}?tab=repositories&q=${q}`, label: 'Find on GitHub' };
}

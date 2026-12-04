import { profile } from './profile';
import type { AppId } from '../apps/meta';

/**
 * Project case studies.
 *
 * Facts (technologies, features, metrics, status) come from Neelabh's own descriptions.
 * Narrative sections (problem, motivation, challenges, solutions) explain those facts and
 * should be reviewed by Neelabh for accuracy. No metric appears here unless he reported it.
 */

export type ProjectCategory = 'Full Stack Development' | 'Artificial Intelligence' | 'Machine Learning' | 'Deep Learning' | 'Research' | 'Backend Engineering';

export interface DiagramStage {
  label: string;
  items?: string[];
}
export interface Diagram {
  title: string;
  stages: DiagramStage[];
  /** Optional note rendered under the diagram. */
  note?: string;
}

export interface Project {
  id: string;
  name: string;
  tagline: string;
  /** One-paragraph summary for cards and search. */
  description: string;
  categories: ProjectCategory[];
  tech: string[];
  accent: string;
  status?: string;
  overview: string;
  problem: string;
  motivation: string;
  diagrams: Diagram[];
  features: string[];
  implementation: { title: string; body: string }[];
  contribution: string[];
  challenges: { challenge: string; solution: string }[];
  metrics: { label: string; value: string; note?: string }[];
  outcomes: string[];
  /** Headline metric for compact views. */
  metric?: { label: string; value: string };
  /** Exact repository URL, only when known. */
  repo?: string;
  /** Live demo URL, only when one exists. */
  demo?: string;
  /** Opens an app inside this desktop instead of an external demo. */
  openApp?: AppId;
}

export const projects: Project[] = [
  {
    id: 'socraticmind',
    name: 'SocraticMind',
    tagline: 'Multi-agent AI interview simulator',
    description:
      'An AI-powered interview platform that simulates technical interviews with 6 specialised AI agents, a Groq/Llama 3 → Gemini fallback chain, RAG-style Socratic hints and a persistent “Reasoning Fingerprint” memory that adapts difficulty across sessions.',
    categories: ['Artificial Intelligence', 'Full Stack Development', 'Backend Engineering'],
    tech: ['Python', 'Flask', 'Groq', 'Llama 3', 'Gemini', 'RAG', 'Multi-agent orchestration', 'faster-whisper', 'Web Speech API'],
    accent: '#8b5cf6',
    overview:
      'SocraticMind simulates technical interviews. Six specialised AI agents, coordinated by a central orchestration layer, run the interview, evaluate the candidate’s answers and generate feedback. Candidates answer by voice or text, get Socratic hints instead of answers, and each session adapts to what the system has learned about how they reason.',
    problem:
      'Realistic interview practice usually needs another person to ask relevant questions, follow up on answers and give structured feedback. Static question banks don’t adapt to what a candidate actually says, and a single-model app stops working the moment that provider has an outage.',
    motivation:
      'Make adaptive, on-demand mock interviews available to any candidate — interviews that guide with Socratic questioning, remember how someone reasons, and stay up even when one model provider fails.',
    diagrams: [
      {
        title: 'System architecture',
        stages: [
          { label: 'Candidate', items: ['Browser UI', 'Voice via Web Speech API', 'Text answers'] },
          { label: 'Flask backend', items: ['Central orchestration layer', 'Speech-to-text with faster-whisper', 'Session state'] },
          { label: '6 specialised agents', items: ['Interview simulation', 'Response evaluation', 'Feedback & Socratic hints'] },
          { label: 'Models & memory', items: ['Groq / Llama 3 → Gemini fallback', 'RAG-style retrieval', '“Reasoning Fingerprint” memory'] },
        ],
      },
    ],
    features: [
      'AI-driven interview simulation.',
      '6 specialised AI agents coordinated by a central orchestration layer.',
      'Multi-model fallback chain: Groq/Llama 3 → Gemini.',
      'RAG-style retrieval for Socratic hints.',
      'Persistent “Reasoning Fingerprint” memory that adapts difficulty across sessions.',
      'Speech and text-based interaction, with response evaluation and AI-generated feedback.',
    ],
    implementation: [
      { title: 'Multi-agent backend', body: 'A Python/Flask backend with 6 specialised agents coordinated through a central orchestration layer.' },
      { title: 'Model fallback', body: 'Requests go to Llama 3 on Groq first and fall back to Gemini, so interview sessions keep running when a model provider fails.' },
      { title: 'Retrieval & memory', body: 'A RAG-style retrieval layer supplies Socratic hints; a persistent “Reasoning Fingerprint” user memory adapts interview difficulty across sessions.' },
      { title: 'Speech', body: 'The Web Speech API handles voice in the browser; faster-whisper provides speech-to-text processing.' },
    ],
    contribution: ['Architected the multi-agent LLM backend, engineered the multi-model fallback chain, and built the retrieval layer and Reasoning Fingerprint memory.'],
    challenges: [
      { challenge: 'A single model provider is a single point of failure mid-interview.', solution: 'A Groq/Llama 3 → Gemini fallback chain keeps sessions running when a provider fails.' },
      { challenge: 'Generic questions and hints are of little use to a candidate.', solution: 'RAG-style retrieval grounds Socratic hints, and the Reasoning Fingerprint memory adapts difficulty to the individual across sessions.' },
      { challenge: 'One prompt doing everything is hard to control.', solution: 'Six agents with focused jobs, coordinated by a central orchestration layer.' },
    ],
    metrics: [{ label: 'Specialised AI agents', value: '6' }],
    outcomes: ['A working interview simulator that accepts voice or text answers, gives Socratic hints, and adapts difficulty across sessions.', 'Sessions survive a model-provider failure through the fallback chain.'],
  },
  {
    id: 'agent-chat',
    name: 'AI Agent Chat App',
    tagline: 'LLM-powered real-time messaging with tool calling',
    description: 'A full-stack GPT-4 agent inside a real-time chat app that calls Tavily Search as an external tool to complete multi-step tasks, with streaming responses, conversation context, per-user rate limiting and JWT-protected endpoints.',
    categories: ['Artificial Intelligence', 'Full Stack Development', 'Backend Engineering'],
    tech: ['Node.js', 'OpenAI GPT-4', 'Tavily Search', 'Stream Chat', 'AWS', 'JWT', 'Tool calling'],
    accent: '#ec4899',
    overview:
      'A real-time messaging app with an AI agent in the conversation. The agent runs on GPT-4 and calls Tavily Search as an external tool when a task needs current information, streaming its replies and keeping track of conversation context.',
    problem: 'A chat model on its own can’t look things up, and multi-step tasks often need fresh information from the web. Exposing an LLM agent publicly also needs protection against abuse.',
    motivation: 'Build an agent that can act — not just answer — inside a familiar real-time chat experience, with the safeguards a public service needs.',
    diagrams: [
      {
        title: 'Agent architecture',
        stages: [
          { label: 'Chat client', items: ['Real-time messaging (Stream Chat)', 'Streaming replies'] },
          { label: 'Node.js service', items: ['JWT-protected endpoints', 'Per-user rate limiting', 'Conversation context'] },
          { label: 'Agent', items: ['OpenAI GPT-4', 'Tool / function calling'] },
          { label: 'Tools', items: ['Tavily Search'] },
        ],
        note: 'Deployed on AWS.',
      },
    ],
    features: ['GPT-4 agent that calls Tavily Search as an external tool.', 'Completes multi-step tasks.', 'Streaming responses.', 'Conversation context management.', 'Per-user rate limiting.', 'JWT-protected endpoints.'],
    implementation: [
      { title: 'Agent & tools', body: 'GPT-4 with tool calling decides when to call Tavily Search and uses the results to complete multi-step tasks.' },
      { title: 'Real-time chat', body: 'Stream Chat provides the messaging layer; agent responses stream into the conversation.' },
      { title: 'Backend', body: 'A Node.js service manages conversation context and integrates the external APIs.' },
      { title: 'Security', body: 'Endpoints are protected with JWT, and per-user rate limiting guards against abuse.' },
    ],
    contribution: ['Shipped the full-stack agent: Node.js service, GPT-4 tool-calling loop, Tavily and Stream Chat integrations, rate limiting and JWT auth.'],
    challenges: [
      { challenge: 'Answers that need current information.', solution: 'Tavily Search exposed to GPT-4 as a tool the agent can call.' },
      { challenge: 'A public LLM endpoint is easy to abuse and costly.', solution: 'Per-user rate limiting and JWT-protected endpoints.' },
    ],
    metrics: [],
    outcomes: ['A working tool-calling agent in a real-time chat app, deployed on AWS.'],
  },
  {
    id: 'teamsync',
    name: 'TeamSync',
    tagline: 'Multi-tenant project management platform',
    description: 'A multi-tenant B2B project-management platform on React, Node.js and Express with MongoDB, MySQL and Redis, containerised with Docker on AWS EC2. Supported 2,500+ users.',
    categories: ['Full Stack Development', 'Backend Engineering'],
    tech: ['React', 'Node.js', 'Express', 'MongoDB', 'MySQL', 'Redis', 'Docker', 'AWS EC2'],
    accent: '#3b82f6',
    overview:
      'TeamSync is a multi-tenant project-management platform for B2B teams. Several organisations share one deployment while their workspaces stay separate. It supported 2,500+ users and handled 30,000+ API requests a month.',
    problem: 'Teams from different organisations need to plan and track work in one product without seeing each other’s data, and the service has to stay responsive as usage grows.',
    motivation: 'Build a production-grade SaaS: a multi-tenant data model, caching, containerised deployment on cloud infrastructure, and a front-end people actually enjoy using.',
    diagrams: [
      {
        title: 'System architecture',
        stages: [
          { label: 'Client', items: ['React single-page app'] },
          { label: 'API', items: ['Node.js + Express', 'REST endpoints', 'Tenant-aware requests'] },
          { label: 'Data', items: ['MongoDB', 'MySQL', 'Redis cache'] },
          { label: 'Infrastructure', items: ['Docker containers', 'AWS EC2'] },
        ],
      },
    ],
    features: ['Multi-tenant workspaces for separate organisations.', 'Project and team management for B2B users.', 'UI/UX optimisation for a smoother user experience.', 'Scalable backend architecture.'],
    implementation: [
      { title: 'Front-end', body: 'A React single-page application, refined through UI/UX optimisation.' },
      { title: 'API', body: 'Node.js and Express provide the REST API that serves every tenant.' },
      { title: 'Data layer', body: 'MongoDB and MySQL store application data; Redis provides caching.' },
      { title: 'Deployment', body: 'Services are containerised with Docker and run on AWS EC2.' },
    ],
    contribution: ['Built the platform across the stack: React front-end, Express API, data layer and Docker/AWS deployment.'],
    challenges: [
      { challenge: 'Keeping each organisation’s data separate on shared infrastructure.', solution: 'A multi-tenant architecture in which data access is scoped to the requesting tenant.' },
      { challenge: 'Repeated reads add load as usage grows.', solution: 'Redis as a caching layer in front of the primary databases.' },
      { challenge: 'Consistent, repeatable deployments.', solution: 'Docker containers deployed to AWS EC2.' },
    ],
    metrics: [
      { label: 'Users supported', value: '2,500+' },
      { label: 'API requests per month', value: '30,000+' },
    ],
    outcomes: ['Supported 2,500+ users.', 'Handled 30,000+ API requests monthly.', 'Improved user experience through UI/UX optimisation.', 'Implemented a scalable backend architecture.'],
    metric: { label: 'Users', value: '2,500+' },
  },
  {
    id: 'inventory-drl',
    name: 'Sustainable Multi-Echelon Inventory Optimization',
    tagline: 'LLM-assisted, explainable deep RL for e-commerce supply chains',
    description:
      'Research on an LLM-assisted decision-support framework for explainable deep-reinforcement-learning-based sustainable multi-echelon inventory optimisation in e-commerce, accounting for carbon and transportation costs.',
    categories: ['Research', 'Artificial Intelligence', 'Deep Learning'],
    tech: ['Deep Reinforcement Learning', 'Large Language Models', 'Explainable AI', 'Supply chain optimisation', 'Python'],
    accent: '#14b8a6',
    status: 'Manuscript under review',
    overview:
      'Full title: “LLM-Assisted Decision Support Framework for Explainable Deep Reinforcement Learning-Based Sustainable Multi-Echelon Inventory Optimization in E-commerce.” A deep RL agent makes inventory decisions across a four-stage supply chain, explainable AI makes those decisions inspectable, and an LLM layer turns them into decision support for planners — with carbon and transportation costs part of the objective.',
    problem:
      'E-commerce supply chains span several stages, and every stage’s stock decision affects the others. Decisions must balance service levels against holding and transportation costs and carbon emissions, and a learned policy is only useful if planners can understand why it recommends an action.',
    motivation: 'Bring deep reinforcement learning to inventory control while keeping its decisions sustainable, explainable and usable by the people who have to act on them.',
    diagrams: [
      { title: 'Supply chain modelled', stages: [{ label: 'Supplier' }, { label: 'Manufacturer' }, { label: 'Warehouse' }, { label: 'Retailer' }], note: 'Inventory moves downstream; each echelon’s ordering decision is part of the policy.' },
      {
        title: 'Decision-support loop',
        stages: [
          { label: 'Supply-chain state', items: ['Inventory across echelons', 'Demand'] },
          { label: 'Deep RL agent', items: ['Inventory decisions', 'Cost + carbon objective'] },
          { label: 'Explainable AI', items: ['Why this action'] },
          { label: 'LLM assistant', items: ['Decision support for planners'] },
        ],
      },
    ],
    features: [
      'Supply-chain optimisation across Supplier → Manufacturer → Warehouse → Retailer.',
      'Deep reinforcement learning for inventory decisions.',
      'LLM-assisted decision support.',
      'Explainable AI for policy transparency.',
      'Carbon and transportation cost considerations.',
      'Sustainable inventory decisions.',
    ],
    implementation: [
      { title: 'Environment', body: 'A multi-echelon e-commerce supply chain with four stages: supplier, manufacturer, warehouse and retailer.' },
      { title: 'Learning', body: 'A deep reinforcement learning agent learns inventory decisions across the echelons.' },
      { title: 'Sustainability', body: 'Carbon emissions and transportation costs are considered alongside inventory costs.' },
      { title: 'Explainability & decision support', body: 'Explainable-AI techniques expose the drivers of each decision, and an LLM layer presents them as decision support.' },
    ],
    contribution: ['Research, modelling and implementation of the framework; author of the manuscript.'],
    challenges: [
      { challenge: 'Cost, service and emissions pull in different directions.', solution: 'Carbon and transportation costs are part of the decision objective, not an afterthought.' },
      { challenge: 'Deep RL policies are black boxes.', solution: 'Explainable AI combined with LLM-generated decision support.' },
    ],
    metrics: [],
    outcomes: ['A decision-support framework combining deep RL, explainable AI and LLMs for sustainable inventory optimisation.', 'Manuscript under review.'],
  },
  {
    id: 'ml-classification',
    name: 'Machine Learning Classification',
    tagline: 'Comparing and tuning classical classifiers',
    description: 'A supervised classification study comparing Random Forest, SVM and XGBoost with GridSearchCV hyperparameter tuning, reaching approximately 88% accuracy.',
    categories: ['Machine Learning'],
    tech: ['Python', 'Scikit-learn', 'Random Forest', 'SVM', 'XGBoost', 'GridSearchCV'],
    accent: '#10b981',
    overview: 'A supervised classification study that trains Random Forest, Support Vector Machine and XGBoost models on the same task, tunes each with GridSearchCV, and compares them. The reported accuracy is approximately 88%.',
    problem: 'Model families behave differently on the same data, and default hyperparameters rarely give a model’s best result. Choosing a model needs a fair, systematic comparison.',
    motivation: 'Practise a disciplined ML workflow: the same data for every model, systematic tuning and comparison on held-out data.',
    diagrams: [
      {
        title: 'Training pipeline',
        stages: [
          { label: 'Data', items: ['Train / test split'] },
          { label: 'Models', items: ['Random Forest', 'SVM', 'XGBoost'] },
          { label: 'Tuning', items: ['GridSearchCV', 'Cross-validated search'] },
          { label: 'Evaluation', items: ['Held-out accuracy', '≈ 88%'] },
        ],
      },
    ],
    features: ['Three model families on one task.', 'Hyperparameter tuning with GridSearchCV.', 'Model comparison on held-out data.'],
    implementation: [
      { title: 'Model training', body: 'Random Forest, SVM and XGBoost classifiers, built with Scikit-learn and XGBoost in Python.' },
      { title: 'Hyperparameter tuning', body: 'GridSearchCV searches each model’s parameter grid using cross-validation on the training data.' },
      { title: 'Evaluation', body: 'Tuned models are compared on held-out data; the best result was approximately 88% accuracy.' },
    ],
    contribution: ['Built the pipeline end to end: training, tuning and evaluation.'],
    challenges: [{ challenge: 'Untuned models make for an unfair comparison.', solution: 'Every model went through the same GridSearchCV process before comparison.' }],
    metrics: [{ label: 'Accuracy', value: '≈ 88%', note: 'As reported for the best tuned model' }],
    outcomes: ['Approximately 88% accuracy.'],
    metric: { label: 'Accuracy', value: '~88%' },
  },
  {
    id: 'cifar10',
    name: 'CIFAR-10 Image Classification',
    tagline: 'Convolutional neural network for 10-class images',
    description: 'A convolutional neural network trained on CIFAR-10 to classify 32×32 colour images into 10 classes, reaching approximately 92% accuracy.',
    categories: ['Deep Learning', 'Machine Learning'],
    tech: ['CNN', 'TensorFlow', 'PyTorch', 'Python', 'Deep Learning'],
    accent: '#f59e0b',
    overview: 'A convolutional neural network for CIFAR-10, the standard benchmark of 60,000 32×32 colour images in 10 classes, built with TensorFlow / PyTorch. The reported accuracy is approximately 92%.',
    problem: 'Small, low-resolution images with varied backgrounds make CIFAR-10 a demanding benchmark for learning visual features.',
    motivation: 'Build and train a CNN end to end and reach strong accuracy on a well-known benchmark.',
    diagrams: [
      {
        title: 'Model pipeline',
        stages: [
          { label: 'Input', items: ['32 × 32 × 3 images', 'Normalised pixels'] },
          { label: 'Feature extractor', items: ['Convolution blocks', 'Pooling'] },
          { label: 'Classifier', items: ['Dense layers', '10-way softmax'] },
          { label: 'Evaluation', items: ['Test-set accuracy', '≈ 92%'] },
        ],
      },
    ],
    features: ['CNN for 10-class image recognition.', 'Training and evaluation on the CIFAR-10 benchmark.'],
    implementation: [
      { title: 'Data', body: 'CIFAR-10 provides 50,000 training and 10,000 test images; pixel values are normalised before training.' },
      { title: 'Architecture', body: 'Convolutional blocks with pooling extract features, followed by fully connected layers and a 10-class softmax.' },
      { title: 'Training & evaluation', body: 'Built with TensorFlow / PyTorch; evaluated on the test set at approximately 92% accuracy.' },
    ],
    contribution: ['Designed, trained and evaluated the network.'],
    challenges: [{ challenge: 'Learning useful features from small 32×32 images.', solution: 'A convolutional architecture that learns spatial features layer by layer.' }],
    metrics: [{ label: 'Accuracy', value: '≈ 92%', note: 'As reported on CIFAR-10' }],
    outcomes: ['Approximately 92% accuracy.'],
    metric: { label: 'Accuracy', value: '~92%' },
  },
  {
    id: 'neelabh-ai',
    name: 'Neelabh AI',
    tagline: 'Custom AI assistant & LLM integration platform',
    description:
      'A full-stack conversational AI application integrating modern large language models through secure APIs, featuring streaming responses, conversation management, Markdown rendering and interactive AI assistance.',
    categories: ['Artificial Intelligence', 'Full Stack Development', 'Backend Engineering'],
    tech: ['React', 'TypeScript', 'Node.js', 'Express', 'LLM APIs', 'REST APIs', 'Streaming (SSE)', 'Groq', 'Gemini'],
    accent: '#6366f1',
    overview:
      'Neelabh AI is the assistant in this desktop’s AI Studio app. It is a custom assistant built on hosted large language models — not a newly trained foundation model. A React + TypeScript client talks to a Node.js backend, which holds the API keys, adds the system prompt and streams the model’s reply back token by token.',
    problem: 'Calling an LLM API directly from a browser would expose the API key, and a chat UI only feels responsive if answers stream in as they’re generated.',
    motivation: 'Show production-style LLM integration: secure key handling, provider abstraction, streaming, prompt engineering and a polished conversation UI.',
    diagrams: [
      {
        title: 'Request flow',
        stages: [
          { label: 'AI Studio (React + TS)', items: ['Chat sessions in browser storage', 'Model & temperature picker', 'Markdown + code highlighting'] },
          { label: 'API (Node.js)', items: ['GET /api/ai/config', 'POST /api/ai/chat', 'Validation & rate limit'] },
          { label: 'Provider adapter', items: ['System prompt added', 'OpenAI-compatible request', 'Keys from env only'] },
          { label: 'LLM providers', items: ['Groq', 'Google Gemini', 'Any OpenAI-compatible API'] },
        ],
        note: 'Replies stream back as Server-Sent Events, relayed to the browser as they arrive.',
      },
    ],
    features: [
      'Streaming responses over Server-Sent Events, with a stop button.',
      'Multiple chat sessions with history, search, rename and delete.',
      'Provider and model selector built from what the server has configured.',
      'Temperature (creativity) control.',
      'Markdown rendering with syntax-highlighted, copyable code blocks.',
      'Copy, regenerate and clear actions; light/dark chat theme.',
      'Clearly labelled demo mode when no provider is configured.',
    ],
    implementation: [
      { title: 'Frontend–backend communication', body: 'The client first calls GET /api/ai/config to learn which providers and models are enabled, then POSTs the conversation to /api/ai/chat and reads the Server-Sent Events stream with the Fetch API, so it can be cancelled with an AbortController.' },
      { title: 'Provider integration', body: 'Groq, Gemini and any other OpenAI-compatible endpoint share one adapter. Providers appear only when their key is set in the server environment; the browser sees provider and model names, never keys or URLs.' },
      { title: 'Prompt engineering', body: 'The server prepends the Neelabh AI system prompt — helpful, technically precise and transparent that it runs on an external model — plus a short block of verified facts about Neelabh, so it can answer questions about him without inventing details.' },
      { title: 'Session management', body: 'Conversations are kept in the viewer’s browser storage. Each request sends the recent history, trimmed to the server’s message and length limits.' },
      { title: 'Error handling & streaming', body: 'Requests are validated (provider, model, roles, size), rate-limited per client and given a timeout. Provider errors such as 401 or 429 become clear messages, mid-stream failures arrive as error events, and the UI keeps partial answers with a retry option.' },
      { title: 'Security', body: 'Keys live only in server environment variables and are excluded from git. Model output is rendered through a Markdown parser and sanitised with DOMPurify before display.' },
      { title: 'Deployment', body: 'One handler core with adapters for an Express server, Vercel functions and Netlify Functions.' },
    ],
    contribution: ['Designed and built the frontend, backend, provider adapters and deployment adapters.'],
    challenges: [
      { challenge: 'Streaming had to work across very different hosts.', solution: 'A provider-agnostic core with thin adapters for Node-style (Express, Vercel) and Fetch-style (Netlify) runtimes.' },
      { challenge: 'Model output is untrusted HTML once rendered.', solution: 'Markdown is parsed, then sanitised with DOMPurify; links open safely in a new tab.' },
      { challenge: 'Without an API key the app could easily look like it works when it doesn’t.', solution: 'An explicit demo mode: unanswered messages say so, and example chats are labelled as pre-written.' },
    ],
    metrics: [],
    outcomes: ['A working AI assistant inside this portfolio, deployable with a single provider API key.'],
    openApp: 'ai',
  },
];

export const projectCategories: ProjectCategory[] = ['Full Stack Development', 'Artificial Intelligence', 'Machine Learning', 'Deep Learning', 'Research', 'Backend Engineering'];

export const SHORT_CATEGORY: Record<ProjectCategory, string> = {
  'Full Stack Development': 'Full Stack',
  'Artificial Intelligence': 'AI',
  'Machine Learning': 'ML',
  'Deep Learning': 'Deep Learning',
  Research: 'Research',
  'Backend Engineering': 'Backend',
};

export function projectRepoLink(p: Project) {
  if (p.repo) return { href: p.repo, label: 'Repository' };
  const q = encodeURIComponent(p.name.split(' ')[0]);
  return { href: `${profile.links.github}?tab=repositories&q=${q}`, label: 'Search on GitHub' };
}

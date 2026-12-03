import type {
  CareerDNA,
  CareerTrack,
  InterviewPrepQuestion,
  LearningModule,
  OpportunityItem,
  ProjectIdeaTemplate,
  RoadmapMilestone,
} from '../types/career';

export const CAREER_TRACKS: CareerTrack[] = [
  {
    id: 'backend-engineering',
    title: 'Backend Engineering',
    tagline: 'APIs, databases, distributed reliability & server architecture',
    description:
      'Design scalable REST/GraphQL services, relational data models, authentication flows, and server-side business logic powering modern web and AI products.',
    demandNote: 'High internship demand across Indian SaaS startups, fintechs, and product teams.',
    requiredSkills: [
      { name: 'Python', targetProficiency: 75, weight: 0.25 },
      { name: 'SQL & Databases', targetProficiency: 70, weight: 0.2 },
      { name: 'REST APIs (FastAPI / Node)', targetProficiency: 70, weight: 0.25 },
      { name: 'Git & Linux', targetProficiency: 65, weight: 0.15 },
      { name: 'Data Structures & Algorithms', targetProficiency: 70, weight: 0.15 },
    ],
    coreOutcomes: [
      'Build and deploy an authenticated REST API with PostgreSQL',
      'Write clean schema migrations, indexing, and error handling',
      'Solve 120+ core DSA problems in Python or C++',
    ],
    idealForInterests: ['Backend Development', 'Systems Programming', 'Cloud & DevOps', 'AI'],
  },
  {
    id: 'ai-ml-systems',
    title: 'Applied AI & ML Systems',
    tagline: 'LLM workflows, Python data pipelines & intelligent applications',
    description:
      'Bridge backend software engineering with applied machine learning, vector search, evaluation pipelines, and reliable AI-powered services.',
    demandNote: 'Strong growth for engineers who combine solid backend fundamentals with AI integration.',
    requiredSkills: [
      { name: 'Python', targetProficiency: 80, weight: 0.3 },
      { name: 'REST APIs (FastAPI / Node)', targetProficiency: 65, weight: 0.2 },
      { name: 'SQL & Databases', targetProficiency: 65, weight: 0.15 },
      { name: 'Machine Learning Foundations', targetProficiency: 65, weight: 0.2 },
      { name: 'Data Structures & Algorithms', targetProficiency: 65, weight: 0.15 },
    ],
    coreOutcomes: [
      'Ship an end-to-end Python FastAPI service with structured ML or RAG evaluation',
      'Master NumPy, Pandas, and API latency/cost tradeoffs',
      'Document reproducible benchmarks in project repositories',
    ],
    idealForInterests: ['AI', 'Data Engineering', 'Backend Development'],
  },
  {
    id: 'fullstack-product',
    title: 'Full-Stack Product Engineering',
    tagline: 'End-to-end TypeScript interfaces paired with resilient APIs',
    description:
      'Own features from responsive React UIs down to database queries, focusing on shipping complete user-facing engineering products.',
    demandNote: 'Versatile track suited for early-stage startups and product hackathons.',
    requiredSkills: [
      { name: 'HTML', targetProficiency: 75, weight: 0.15 },
      { name: 'CSS', targetProficiency: 70, weight: 0.15 },
      { name: 'JavaScript / TypeScript', targetProficiency: 75, weight: 0.25 },
      { name: 'REST APIs (FastAPI / Node)', targetProficiency: 70, weight: 0.25 },
      { name: 'SQL & Databases', targetProficiency: 65, weight: 0.2 },
    ],
    coreOutcomes: [
      'Deliver 2 full-stack deployed web apps with clean state management',
      'Connect React TypeScript frontends to persistent SQL backends',
      'Implement responsive UI + accessible form validation',
    ],
    idealForInterests: ['Web Development', 'Backend Development', 'Product Design'],
  },
  {
    id: 'cloud-devops',
    title: 'Cloud & Platform Engineering',
    tagline: 'Containers, Linux internals, CI/CD pipelines & cloud runtime',
    description:
      'Automate builds, containerize backend workloads, manage cloud deployments, and observe production reliability.',
    demandNote: 'Strong differentiator when paired with backend projects on Cloud Run or AWS.',
    requiredSkills: [
      { name: 'Git & Linux', targetProficiency: 75, weight: 0.3 },
      { name: 'Python', targetProficiency: 65, weight: 0.2 },
      { name: 'Docker & Containers', targetProficiency: 70, weight: 0.25 },
      { name: 'REST APIs (FastAPI / Node)', targetProficiency: 60, weight: 0.15 },
      { name: 'SQL & Databases', targetProficiency: 60, weight: 0.1 },
    ],
    coreOutcomes: [
      'Containerize a multi-service backend with Docker Compose',
      'Automate test and build checks via GitHub Actions',
      'Deploy a stateless service to Google Cloud Run',
    ],
    idealForInterests: ['Cloud & DevOps', 'Backend Development', 'Systems Programming'],
  },
];

export const DISCOVERY_QUIZ_QUESTIONS: {
  id: string;
  question: string;
  options: { id: string; label: string; interests: string[]; trackHint: string }[];
}[] = [
  {
    id: 'q-work',
    question: 'When you open a software project, which part excites you most?',
    options: [
      { id: 'apis', label: 'Designing APIs, data models, and server logic', interests: ['Backend Development'], trackHint: 'backend-engineering' },
      { id: 'ui', label: 'Crafting interactive screens and user flows', interests: ['Web Development', 'Product Design'], trackHint: 'fullstack-product' },
      { id: 'ai', label: 'Teaching software to analyze data or reason with AI', interests: ['AI', 'Data Engineering'], trackHint: 'ai-ml-systems' },
      { id: 'infra', label: 'Automating builds, Linux servers, and cloud reliability', interests: ['Cloud & DevOps', 'Systems Programming'], trackHint: 'cloud-devops' },
    ],
  },
  {
    id: 'q-problem',
    question: 'Which kind of challenge feels most rewarding to solve?',
    options: [
      { id: 'perf', label: 'Making slow database queries and endpoints fast', interests: ['Backend Development', 'Systems Programming'], trackHint: 'backend-engineering' },
      { id: 'product', label: 'Turning a rough idea into a clean, usable web app', interests: ['Web Development'], trackHint: 'fullstack-product' },
      { id: 'eval', label: 'Evaluating datasets, models, or prompt accuracy', interests: ['AI', 'Data Engineering'], trackHint: 'ai-ml-systems' },
      { id: 'deploy', label: 'Debugging containers, networking, and CI pipelines', interests: ['Cloud & DevOps'], trackHint: 'cloud-devops' },
    ],
  },
  {
    id: 'q-artifact',
    question: 'Which project would you proudly demo in an interview?',
    options: [
      { id: 'ledger', label: 'A tested REST API with auth and PostgreSQL', interests: ['Backend Development'], trackHint: 'backend-engineering' },
      { id: 'saas', label: 'A responsive React + TypeScript product dashboard', interests: ['Web Development', 'Product Design'], trackHint: 'fullstack-product' },
      { id: 'assistant', label: 'An evaluated AI study assistant or document parser', interests: ['AI'], trackHint: 'ai-ml-systems' },
      { id: 'pipeline', label: 'A Dockerized multi-service deployment with CI/CD', interests: ['Cloud & DevOps'], trackHint: 'cloud-devops' },
    ],
  },
  {
    id: 'q-learning',
    question: 'How do you prefer to learn a new technical concept?',
    options: [
      { id: 'docs', label: 'Reading protocol specs and writing clean backend code', interests: ['Backend Development'], trackHint: 'backend-engineering' },
      { id: 'visual', label: 'Building visual prototypes and seeing instant UI feedback', interests: ['Web Development'], trackHint: 'fullstack-product' },
      { id: 'notebooks', label: 'Running experiments on datasets and measuring scores', interests: ['AI', 'Data Engineering'], trackHint: 'ai-ml-systems' },
      { id: 'terminal', label: 'Working inside the Linux terminal and shell scripts', interests: ['Cloud & DevOps', 'Systems Programming'], trackHint: 'cloud-devops' },
    ],
  },
];

export const PROJECT_IDEA_CATALOG: ProjectIdeaTemplate[] = [
  {
    id: 'idea-be-tracker-api',
    title: 'Student Internship & Application Tracker API',
    trackId: 'backend-engineering',
    complexity: 'Intermediate',
    estimatedHours: 24,
    skills: ['Python', 'REST APIs (FastAPI / Node)', 'SQL & Databases', 'Git & Linux'],
    description:
      'Build a clean REST API with FastAPI + PostgreSQL for tracking job applications, status transitions, and search filters with automated pytest tests.',
    deliverables: [
      'Normalized SQL schema with foreign keys & indexes',
      'Authenticated CRUD endpoints + Pydantic validation',
      'At least 10 automated API tests + README setup guide',
    ],
  },
  {
    id: 'idea-be-rate-limiter',
    title: 'URL Shortener & Analytics Service',
    trackId: 'backend-engineering',
    complexity: 'Intermediate',
    estimatedHours: 20,
    skills: ['Python', 'REST APIs (FastAPI / Node)', 'SQL & Databases', 'Data Structures & Algorithms'],
    description:
      'Design a high-throughput URL shortener with collision-safe slug encoding, rate limiting, and click analytics queries.',
    deliverables: [
      'Deterministic base62 slug generation & redirect endpoint',
      'Per-IP rate limiter middleware and error handling',
      'Indexed analytics queries + load-test summary',
    ],
  },
  {
    id: 'idea-ai-doc-eval',
    title: 'Structured Study Notes Q&A & Evaluation Harness',
    trackId: 'ai-ml-systems',
    complexity: 'Intermediate',
    estimatedHours: 28,
    skills: ['Python', 'Machine Learning Foundations', 'REST APIs (FastAPI / Node)', 'SQL & Databases'],
    description:
      'Wrap an extractive/LLM syllabus Q&A pipeline inside FastAPI and ship a 20-question benchmark suite measuring groundedness and latency.',
    deliverables: [
      'Chunking + retrieval pipeline with citation output',
      'Automated JSON schema validation & fallback handling',
      'Reproducible evaluation table comparing 2 prompt versions',
    ],
  },
  {
    id: 'idea-ai-expense-classifier',
    title: 'Hostel & Student Expense Categorizer ML Service',
    trackId: 'ai-ml-systems',
    complexity: 'Beginner',
    estimatedHours: 16,
    skills: ['Python', 'Machine Learning Foundations', 'SQL & Databases'],
    description:
      'Train a lightweight scikit-learn text classifier on categorized expense notes, log precision/recall, and expose a prediction endpoint.',
    deliverables: [
      'Cleaned dataset split with baseline vs tuned F1 score',
      'FastAPI /predict endpoint with input validation',
      'Confusion matrix summary documented in README',
    ],
  },
  {
    id: 'idea-fs-campus-board',
    title: 'Campus Study Group & Resource Hub',
    trackId: 'fullstack-product',
    complexity: 'Intermediate',
    estimatedHours: 28,
    skills: ['HTML', 'CSS', 'JavaScript / TypeScript', 'REST APIs (FastAPI / Node)', 'SQL & Databases'],
    description:
      'Full-stack React + TypeScript application backed by a relational SQL API where students organize exam notes, schedules, and study sessions.',
    deliverables: [
      'Responsive TypeScript UI with accessible form states',
      'REST API with search, filtering, and persistence',
      'Deployed demo + clear architecture README',
    ],
  },
  {
    id: 'idea-cd-container-stack',
    title: 'Containerized API + Postgres CI/CD Blueprint',
    trackId: 'cloud-devops',
    complexity: 'Intermediate',
    estimatedHours: 22,
    skills: ['Git & Linux', 'Docker & Containers', 'Python', 'REST APIs (FastAPI / Node)'],
    description:
      'Package a Python API and PostgreSQL database with multi-stage Dockerfiles, health checks, GitHub Actions CI, and Cloud Run deployment docs.',
    deliverables: [
      'Multi-stage Dockerfile + docker-compose.yml',
      'GitHub Actions workflow running lint + tests on PR',
      'Health endpoint, structured logs, and runbook',
    ],
  },
];

export const INTERVIEW_PREP_QUESTIONS: InterviewPrepQuestion[] = [
  {
    id: 'iq-be-1',
    trackId: 'backend-engineering',
    category: 'Technical',
    question: 'Explain the difference between SQL indexing, primary keys, and foreign keys with a real query example.',
    tip: 'Walk through how a B-Tree index speeds up WHERE lookups while adding small write overhead.',
  },
  {
    id: 'iq-be-2',
    trackId: 'backend-engineering',
    category: 'Technical',
    question: 'How do you design idempotent REST endpoints and choose between 400, 401, 403, 404, and 409 status codes?',
    tip: 'Give concrete examples from an API project you built or plan to build.',
  },
  {
    id: 'iq-be-3',
    trackId: 'backend-engineering',
    category: 'System & Project',
    question: 'Walk through one project in your portfolio: what broke during testing and how did you debug it?',
    tip: 'Use Situation → Technical Root Cause → Fix → Measurable Verification.',
  },
  {
    id: 'iq-ai-1',
    trackId: 'ai-ml-systems',
    category: 'Technical',
    question: 'How do you evaluate an AI feature reliably so you know a prompt or model change actually improved quality?',
    tip: 'Mention frozen test cases, schema validation, failure taxonomy, and deterministic checks.',
  },
  {
    id: 'iq-ai-2',
    trackId: 'ai-ml-systems',
    category: 'Technical',
    question: 'When is precision more important than recall, and how do you handle overfitting on small datasets?',
    tip: 'Tie your answer to a concrete classification or retrieval use case.',
  },
  {
    id: 'iq-fs-1',
    trackId: 'fullstack-product',
    category: 'Technical',
    question: 'How do you manage loading, error, and optimistic states cleanly when a React frontend talks to a REST API?',
    tip: 'Discuss aborting stale requests, validating payloads, and preserving form state on failure.',
  },
  {
    id: 'iq-fs-2',
    trackId: 'fullstack-product',
    category: 'System & Project',
    question: 'How do you structure TypeScript types shared between UI components and backend API responses?',
    tip: 'Explain runtime validation at boundaries so malformed API payloads never crash the UI.',
  },
  {
    id: 'iq-cd-1',
    trackId: 'cloud-devops',
    category: 'Technical',
    question: 'Why use multi-stage Docker builds, and what happens inside a container when a process listens on localhost vs 0.0.0.0?',
    tip: 'Highlight smaller attack surface, faster cold starts, and Cloud Run/Docker networking.',
  },
  {
    id: 'iq-gen-1',
    trackId: 'all',
    category: 'Behavioral',
    question: 'Tell me about yourself and why you are targeting this engineering track right now.',
    tip: 'Keep it under 75 seconds: academic baseline → 1–2 concrete projects → what you are actively building next.',
  },
  {
    id: 'iq-gen-2',
    trackId: 'all',
    category: 'Behavioral',
    question: 'How do you manage semester exams alongside consistent daily technical upskilling?',
    tip: 'Reference your realistic weekly study-hour budget and how you scope milestones to fit it.',
  },
];

export const DEFAULT_BACKEND_MILESTONES: RoadmapMilestone[] = [
  {
    id: 'ms-be-1',
    trackId: 'backend-engineering',
    phase: 'Foundation',
    title: 'Upgrade Python from basics to OOP & modules',
    description:
      'Move beyond syntax into virtual environments, type hints, file I/O, exception handling, and structured packages.',
    targetWeek: 'Weeks 1–2',
    estimatedHours: 24,
    status: 'in_progress',
    linkedSkills: ['Python'],
  },
  {
    id: 'ms-be-2',
    trackId: 'backend-engineering',
    phase: 'Foundation',
    title: 'Git workflow & Linux command-line fluency',
    description:
      'Master branching, pull requests, SSH, process inspection, and environment variables for backend development.',
    targetWeek: 'Week 3',
    estimatedHours: 14,
    status: 'pending',
    linkedSkills: ['Git & Linux'],
  },
  {
    id: 'ms-be-3',
    trackId: 'backend-engineering',
    phase: 'Core Engineering',
    title: 'Relational databases & SQL schema design',
    description:
      'Design normalized PostgreSQL schemas, joins, indexes, and transactions instead of flat-file storage.',
    targetWeek: 'Weeks 4–5',
    estimatedHours: 26,
    status: 'pending',
    linkedSkills: ['SQL & Databases'],
  },
  {
    id: 'ms-be-4',
    trackId: 'backend-engineering',
    phase: 'Core Engineering',
    title: 'Build production-style REST APIs with FastAPI',
    description:
      'Implement routing, Pydantic validation, JWT authentication, pagination, and OpenAPI documentation.',
    targetWeek: 'Weeks 6–8',
    estimatedHours: 36,
    status: 'pending',
    linkedSkills: ['REST APIs (FastAPI / Node)', 'Python'],
  },
  {
    id: 'ms-be-5',
    trackId: 'backend-engineering',
    phase: 'Projects & Proof',
    title: 'Ship a deployed Backend + AI utility project',
    description:
      'Combine your Backend & AI interests into a documented API project with unit tests, database persistence, and README architecture notes.',
    targetWeek: 'Weeks 9–11',
    estimatedHours: 40,
    status: 'pending',
    linkedSkills: ['REST APIs (FastAPI / Node)', 'SQL & Databases', 'Python'],
  },
  {
    id: 'ms-be-6',
    trackId: 'backend-engineering',
    phase: 'Internship Readiness',
    title: 'Core DSA patterns & mock backend interviews',
    description:
      'Practice arrays, hash maps, trees, graphs, and API design walkthroughs tailored to Indian campus & off-campus internships.',
    targetWeek: 'Weeks 12–14',
    estimatedHours: 38,
    status: 'pending',
    linkedSkills: ['Data Structures & Algorithms'],
  },
];

export const TRACK_MILESTONES: Record<string, RoadmapMilestone[]> = {
  'backend-engineering': DEFAULT_BACKEND_MILESTONES,
  'ai-ml-systems': [
    {
      id: 'ms-ai-1',
      trackId: 'ai-ml-systems',
      phase: 'Foundation',
      title: 'Python scientific stack & NumPy/Pandas fluency',
      description:
        'Master vectorized NumPy operations, Pandas data cleaning, virtual environments, and reproducible notebooks.',
      targetWeek: 'Weeks 1–2',
      estimatedHours: 24,
      status: 'pending',
      linkedSkills: ['Python'],
    },
    {
      id: 'ms-ai-2',
      trackId: 'ai-ml-systems',
      phase: 'Foundation',
      title: 'Linear algebra, probability & SQL data extraction',
      description:
        'Build intuition for gradients, distributions, and writing analytical SQL queries for dataset preparation.',
      targetWeek: 'Weeks 3–4',
      estimatedHours: 22,
      status: 'pending',
      linkedSkills: ['SQL & Databases', 'Machine Learning Foundations'],
    },
    {
      id: 'ms-ai-3',
      trackId: 'ai-ml-systems',
      phase: 'Core Engineering',
      title: 'Supervised ML pipelines & model evaluation',
      description:
        'Train regression, tree, and classification models with scikit-learn using proper train/val splits and error metrics.',
      targetWeek: 'Weeks 5–7',
      estimatedHours: 32,
      status: 'pending',
      linkedSkills: ['Machine Learning Foundations', 'Python'],
    },
    {
      id: 'ms-ai-4',
      trackId: 'ai-ml-systems',
      phase: 'Core Engineering',
      title: 'Wrap ML & LLM workflows in FastAPI endpoints',
      description:
        'Serve inference and structured prompt pipelines behind validated REST APIs with latency and error handling.',
      targetWeek: 'Weeks 8–9',
      estimatedHours: 26,
      status: 'pending',
      linkedSkills: ['REST APIs (FastAPI / Node)', 'Python'],
    },
    {
      id: 'ms-ai-5',
      trackId: 'ai-ml-systems',
      phase: 'Projects & Proof',
      title: 'Ship an evaluated Applied AI service project',
      description:
        'Build an end-to-end AI tool with benchmark datasets, evaluation scores, and reproducible API documentation.',
      targetWeek: 'Weeks 10–12',
      estimatedHours: 38,
      status: 'pending',
      linkedSkills: ['Machine Learning Foundations', 'REST APIs (FastAPI / Node)'],
    },
    {
      id: 'ms-ai-6',
      trackId: 'ai-ml-systems',
      phase: 'Internship Readiness',
      title: 'Python DSA & applied ML case-study interviews',
      description:
        'Practice core coding patterns alongside ML trade-offs (overfitting, precision/recall, inference cost).',
      targetWeek: 'Weeks 13–14',
      estimatedHours: 30,
      status: 'pending',
      linkedSkills: ['Data Structures & Algorithms', 'Machine Learning Foundations'],
    },
  ],
  'fullstack-product': [
    {
      id: 'ms-fs-1',
      trackId: 'fullstack-product',
      phase: 'Foundation',
      title: 'Modern JavaScript, TypeScript & responsive CSS',
      description:
        'Solidify async/await, DOM state, TypeScript interfaces, Flexbox/Grid layouts, and accessible HTML semantics.',
      targetWeek: 'Weeks 1–2',
      estimatedHours: 24,
      status: 'pending',
      linkedSkills: ['HTML', 'CSS', 'JavaScript / TypeScript'],
    },
    {
      id: 'ms-fs-2',
      trackId: 'fullstack-product',
      phase: 'Foundation',
      title: 'React component architecture & state flows',
      description:
        'Build reusable hooks, controlled forms, client-side routing, and clean loading/error states in React + TypeScript.',
      targetWeek: 'Weeks 3–4',
      estimatedHours: 26,
      status: 'pending',
      linkedSkills: ['JavaScript / TypeScript'],
    },
    {
      id: 'ms-fs-3',
      trackId: 'fullstack-product',
      phase: 'Core Engineering',
      title: 'Relational database modeling & SQL persistence',
      description:
        'Design PostgreSQL tables, foreign keys, and query patterns to back real user workflows.',
      targetWeek: 'Weeks 5–6',
      estimatedHours: 22,
      status: 'pending',
      linkedSkills: ['SQL & Databases'],
    },
    {
      id: 'ms-fs-4',
      trackId: 'fullstack-product',
      phase: 'Core Engineering',
      title: 'Connect React UI to authenticated REST APIs',
      description:
        'Build Node/FastAPI endpoints with input validation, session/JWT auth, and clean frontend data fetching.',
      targetWeek: 'Weeks 7–9',
      estimatedHours: 32,
      status: 'pending',
      linkedSkills: ['REST APIs (FastAPI / Node)', 'JavaScript / TypeScript'],
    },
    {
      id: 'ms-fs-5',
      trackId: 'fullstack-product',
      phase: 'Projects & Proof',
      title: 'Ship a deployed full-stack product application',
      description:
        'Deliver a polished React + TypeScript + SQL application with responsive mobile views and documented API routes.',
      targetWeek: 'Weeks 10–12',
      estimatedHours: 38,
      status: 'pending',
      linkedSkills: ['JavaScript / TypeScript', 'REST APIs (FastAPI / Node)', 'SQL & Databases'],
    },
    {
      id: 'ms-fs-6',
      trackId: 'fullstack-product',
      phase: 'Internship Readiness',
      title: 'UI debugging, DSA fundamentals & product walkthroughs',
      description:
        'Prepare live project demos, state-management explanations, and JavaScript/Python coding rounds.',
      targetWeek: 'Weeks 13–14',
      estimatedHours: 28,
      status: 'pending',
      linkedSkills: ['JavaScript / TypeScript'],
    },
  ],
  'cloud-devops': [
    {
      id: 'ms-cd-1',
      trackId: 'cloud-devops',
      phase: 'Foundation',
      title: 'Linux system administration, networking & shell scripting',
      description:
        'Master permissions, systemd, ports, DNS/HTTP diagnostics, bash scripting, and Git workflows.',
      targetWeek: 'Weeks 1–2',
      estimatedHours: 24,
      status: 'pending',
      linkedSkills: ['Git & Linux'],
    },
    {
      id: 'ms-cd-2',
      trackId: 'cloud-devops',
      phase: 'Foundation',
      title: 'Python automation scripts for ops & health checks',
      description:
        'Write CLI utilities for log parsing, API health probes, and automated environment checks.',
      targetWeek: 'Week 3',
      estimatedHours: 18,
      status: 'pending',
      linkedSkills: ['Python', 'Git & Linux'],
    },
    {
      id: 'ms-cd-3',
      trackId: 'cloud-devops',
      phase: 'Core Engineering',
      title: 'Containerize services with Docker & Docker Compose',
      description:
        'Write multi-stage Dockerfiles, manage volumes/networks, and orchestrate an API + database stack locally.',
      targetWeek: 'Weeks 4–6',
      estimatedHours: 28,
      status: 'pending',
      linkedSkills: ['Docker & Containers', 'REST APIs (FastAPI / Node)'],
    },
    {
      id: 'ms-cd-4',
      trackId: 'cloud-devops',
      phase: 'Core Engineering',
      title: 'Automated CI/CD pipelines with GitHub Actions',
      description:
        'Configure lint, unit tests, container builds, and artifact checks on every pull request.',
      targetWeek: 'Weeks 7–8',
      estimatedHours: 22,
      status: 'pending',
      linkedSkills: ['Git & Linux', 'Docker & Containers'],
    },
    {
      id: 'ms-cd-5',
      trackId: 'cloud-devops',
      phase: 'Projects & Proof',
      title: 'Deploy a containerized API & SQL stack to Cloud Run',
      description:
        'Ship a stateless container workload with environment secrets, health endpoints, and structured logs.',
      targetWeek: 'Weeks 9–11',
      estimatedHours: 34,
      status: 'pending',
      linkedSkills: ['Docker & Containers', 'SQL & Databases', 'REST APIs (FastAPI / Node)'],
    },
    {
      id: 'ms-cd-6',
      trackId: 'cloud-devops',
      phase: 'Internship Readiness',
      title: 'Incident debugging & platform architecture drills',
      description:
        'Practice container troubleshooting, port/network diagnostics, and deployment trade-offs for cloud internships.',
      targetWeek: 'Weeks 12–13',
      estimatedHours: 24,
      status: 'pending',
      linkedSkills: ['Docker & Containers', 'Git & Linux'],
    },
  ],
};

export function getMilestonesForTrack(
  trackId: string,
  preserveFirstAsInProgress = false
): RoadmapMilestone[] {
  const template = TRACK_MILESTONES[trackId] ?? DEFAULT_BACKEND_MILESTONES;
  return template.map((m, idx) => ({
    ...m,
    linkedSkills: [...m.linkedSkills],
    status: preserveFirstAsInProgress && idx === 0 ? 'in_progress' : 'pending',
  }));
}

export const DEFAULT_LEARNING_MODULES: LearningModule[] = [
  {
    id: 'lm-python-backend',
    title: 'Python for Backend Engineering',
    skillName: 'Python',
    category: 'Languages',
    priority: 'Core',
    estimatedHours: 20,
    completedHours: 8,
    status: 'In Progress',
    summary:
      'Bridge from Python basics to clean modular code, typing, async/await, and pytest unit testing.',
    topics: ['Virtualenvs & pip/uv', 'Type annotations & dataclasses', 'HTTP clients & JSON parsing', 'Pytest basics'],
  },
  {
    id: 'lm-sql-postgres',
    title: 'Relational Modeling & SQL Queries',
    skillName: 'SQL & Databases',
    category: 'Databases',
    priority: 'Core',
    estimatedHours: 22,
    completedHours: 0,
    status: 'Not Started',
    summary:
      'Learn schema normalization, foreign keys, aggregations, indexing, and query optimization in PostgreSQL.',
    topics: ['SELECT, JOIN & GROUP BY', 'Primary & foreign key design', 'B-Tree indexes & EXPLAIN', 'Transactions & ACID'],
  },
  {
    id: 'lm-fastapi-rest',
    title: 'REST API Design with FastAPI',
    skillName: 'REST APIs (FastAPI / Node)',
    category: 'Backend & APIs',
    priority: 'Core',
    estimatedHours: 28,
    completedHours: 0,
    status: 'Not Started',
    summary:
      'Design clean HTTP endpoints, validation schemas, auth middleware, and SQLAlchemy persistence.',
    topics: ['HTTP verbs & status codes', 'Pydantic request/response models', 'JWT auth & password hashing', 'Error handling & logging'],
  },
  {
    id: 'lm-git-linux',
    title: 'Git Collaboration & Linux Essentials',
    skillName: 'Git & Linux',
    category: 'CS Fundamentals',
    priority: 'Core',
    estimatedHours: 12,
    completedHours: 2,
    status: 'In Progress',
    summary:
      'Daily developer tooling: branching, resolving merge conflicts, shell scripting, and port/process debugging.',
    topics: ['Git rebase vs merge', 'Environment variables (.env)', 'Shell pipes & grep', 'HTTP debugging with curl'],
  },
  {
    id: 'lm-dsa-core',
    title: 'DSA Foundations in C & Python',
    skillName: 'Data Structures & Algorithms',
    category: 'CS Fundamentals',
    priority: 'Recommended',
    estimatedHours: 36,
    completedHours: 6,
    status: 'In Progress',
    summary:
      'Leverage your C foundation to master pointers, memory, complexity analysis, and interview problem patterns.',
    topics: ['Time & space complexity', 'Two pointers & sliding window', 'Stacks, queues & hash maps', 'Trees & BFS/DFS'],
  },
  {
    id: 'lm-ai-apis',
    title: 'Applied AI Integration Patterns',
    skillName: 'Machine Learning Foundations',
    category: 'AI & Data',
    priority: 'Stretch',
    estimatedHours: 18,
    completedHours: 0,
    status: 'Not Started',
    summary:
      'Structured prompting, embeddings, evaluation rubrics, and wrapping AI capabilities inside reliable backend APIs.',
    topics: ['Structured JSON outputs', 'Vector similarity basics', 'Latency & token budgeting', 'Prompt evaluation tests'],
  },
  {
    id: 'lm-js-ts',
    title: 'TypeScript & Modern React UI',
    skillName: 'JavaScript / TypeScript',
    category: 'Web & Frontend',
    priority: 'Recommended',
    estimatedHours: 24,
    completedHours: 0,
    status: 'Not Started',
    summary:
      'Strict TypeScript types, component composition, accessible forms, and resilient API state handling.',
    topics: ['TypeScript interfaces & generics', 'Hooks & derived state', 'Accessible forms & validation', 'API error boundaries'],
  },
  {
    id: 'lm-docker-cloud',
    title: 'Docker Containers & Cloud Deployment',
    skillName: 'Docker & Containers',
    category: 'CS Fundamentals',
    priority: 'Stretch',
    estimatedHours: 18,
    completedHours: 0,
    status: 'Not Started',
    summary:
      'Package applications with multi-stage Dockerfiles, local Compose stacks, and stateless cloud runtimes.',
    topics: ['Multi-stage Dockerfiles', 'Docker Compose networking', 'Health checks & env secrets', 'CI/CD checks'],
  },
];

export const DEMO_OPPORTUNITIES: OpportunityItem[] = [
  {
    id: 'opp-backend-intern-saas',
    title: 'Backend Engineering Summer Intern (Sample)',
    organization: 'FinLedger Cloud India (Demo Company)',
    category: 'Internship',
    targetYears: ['Second year', 'Third year'],
    minCgpa: 7.0,
    relevantSkills: ['Python', 'REST APIs (FastAPI / Node)', 'SQL & Databases', 'Git & Linux'],
    relevantTracks: ['backend-engineering', 'fullstack-product'],
    cycleNote: 'Demo Sample — Typical 8–12 week summer internship cycle',
    mode: 'Hybrid / Bengaluru (Sample)',
    summary:
      'Build internal accounting APIs, optimize PostgreSQL queries, and write automated API tests with a mentorship pod.',
    isDemoSample: true,
  },
  {
    id: 'opp-ai-hackathon',
    title: 'National Campus AI & Systems Hackathon (Sample)',
    organization: 'IndiaBuild Student Collective (Demo Event)',
    category: 'Hackathon',
    targetYears: ['First year', 'Second year', 'Third year', 'Final year'],
    relevantSkills: ['Python', 'REST APIs (FastAPI / Node)', 'HTML', 'CSS'],
    relevantTracks: ['ai-ml-systems', 'backend-engineering', 'fullstack-product'],
    cycleNote: 'Demo Sample — Illustrative 36-hour collegiate build sprint',
    mode: 'Online + Regional Finals (Sample)',
    summary:
      'Team-based prototype sprint focused on practical developer tools, campus utilities, and applied AI APIs.',
    isDemoSample: true,
  },
  {
    id: 'opp-oss-fellowship',
    title: 'Open-Source Backend Mentorship Cohort (Sample)',
    organization: 'OSS India Foundation (Demo Program)',
    category: 'Competition',
    targetYears: ['Second year', 'Third year'],
    relevantSkills: ['Python', 'C', 'Git & Linux', 'Data Structures & Algorithms'],
    relevantTracks: ['backend-engineering', 'cloud-devops'],
    cycleNote: 'Demo Sample — Illustrative 6-week mentored PR contribution track',
    mode: 'Remote (Sample)',
    summary:
      'Contribute bug fixes, documentation, and test coverage to open-source Python and systems repositories.',
    isDemoSample: true,
  },
  {
    id: 'opp-eng-scholarship',
    title: 'Merit-cum-Project Engineering Grant (Sample)',
    organization: 'TechShiksha Foundation (Demo Grant)',
    category: 'Scholarship',
    targetYears: ['Second year', 'Third year'],
    minCgpa: 7.2,
    relevantSkills: ['C', 'Python', 'HTML', 'CSS'],
    relevantTracks: ['backend-engineering', 'ai-ml-systems', 'fullstack-product', 'cloud-devops'],
    cycleNote: 'Demo Sample — Illustrative annual academic + project stipend',
    mode: 'Pan-India (Sample)',
    summary:
      'Supports second- and third-year B.Tech students demonstrating steady academic standing and documented self-built projects.',
    isDemoSample: true,
  },
  {
    id: 'opp-data-ai-intern',
    title: 'Junior AI & Python Automation Intern (Sample)',
    organization: 'PulseOps Analytics (Demo Company)',
    category: 'Internship',
    targetYears: ['Second year', 'Third year', 'Final year'],
    minCgpa: 7.0,
    relevantSkills: ['Python', 'SQL & Databases', 'Machine Learning Foundations'],
    relevantTracks: ['ai-ml-systems', 'backend-engineering'],
    cycleNote: 'Demo Sample — Illustrative part-time/winter remote internship',
    mode: 'Remote (Sample)',
    summary:
      'Assist engineers in building Python ETL scripts, structured document parsers, and API evaluation dashboards.',
    isDemoSample: true,
  },
];

export const ARJUN_DEMO_PERSONA: CareerDNA = {
  version: 1,
  isDemoPersona: true,
  onboardingCompleted: true,
  name: 'Arjun Sharma',
  academic: {
    degree: 'B.Tech',
    branch: 'CSE',
    year: 'Second year',
    cgpa: 7.4,
    institution: 'Demo Engineering Institute (Sample Profile)',
  },
  personalDetails: {
    location: 'Hyderabad, India',
    headline: 'Second-year B.Tech CSE student building Python & SQL backend systems',
    bio: 'Focusing on clean REST APIs, relational data modeling, and practical developer utilities while preparing for a backend engineering internship.',
    modePreference: 'hybrid',
  },
  interests: ['Backend Development', 'AI'],
  primaryGoal: 'Secure a backend development internship',
  targetTrackId: 'backend-engineering',
  dailyStudyHours: 2,
  skills: [
    {
      id: 'sk-c',
      name: 'C',
      category: 'Languages',
      level: 'Intermediate',
      proficiency: 58,
      notes: 'Strong grasp of loops, pointers, structs, and coursework labs.',
    },
    {
      id: 'sk-python',
      name: 'Python',
      category: 'Languages',
      level: 'Beginner',
      proficiency: 38,
      notes: 'Python basics — syntax, lists/dicts, functions; transitioning to OOP & APIs.',
    },
    {
      id: 'sk-html',
      name: 'HTML',
      category: 'Web & Frontend',
      level: 'Intermediate',
      proficiency: 65,
      notes: 'Semantic tags, forms, and structured static pages.',
    },
    {
      id: 'sk-css',
      name: 'CSS',
      category: 'Web & Frontend',
      level: 'Beginner',
      proficiency: 48,
      notes: 'Flexbox layouts and foundational styling.',
    },
  ],
  projects: [
    {
      id: 'proj-cli-expense',
      title: 'Hostel Expense CLI Tracker',
      description:
        'A beginner command-line utility built to log daily mess/hostel expenses, categorize entries, and summarize monthly totals using file-based storage.',
      skillsDemonstrated: ['C', 'Python'],
      status: 'Completed',
      complexity: 'Beginner',
      evidenceSummary: 'Working local CLI script with CSV export and input validation.',
      updatedAt: '2026-11-18',
    },
    {
      id: 'proj-notes-site',
      title: 'Semester CSE Notes Static Portal',
      description:
        'A beginner multi-page static website organizing second-year CSE lab handouts and exam formulas with clean navigation.',
      skillsDemonstrated: ['HTML', 'CSS'],
      status: 'Completed',
      complexity: 'Beginner',
      evidenceSummary: 'Responsive multi-page layout tested across desktop and mobile.',
      updatedAt: '2026-11-24',
    },
  ],
  milestones: DEFAULT_BACKEND_MILESTONES,
  learningModules: DEFAULT_LEARNING_MODULES,
  achievements: [
    {
      id: 'ach-1',
      title: 'Completed First-Year C Programming Lab with Distinction',
      category: 'Academic',
      dateLabel: 'Semester 2 (Demo)',
      description: 'Built foundational problem-solving habits in C arrays, pointers, and file I/O.',
    },
    {
      id: 'ach-2',
      title: 'Shipped 2 Beginner Self-Directed Projects',
      category: 'Technical',
      dateLabel: 'Semester 3 (Demo)',
      description: 'Moved beyond classroom assignments by building a CLI tracker and static notes site.',
    },
  ],
  activities: [
    {
      id: 'act-1',
      action: 'Loaded Demo Persona: Arjun Sharma (B.Tech CSE, Second year)',
      module: 'profile',
      timestamp: 'Demo Baseline',
    },
    {
      id: 'act-2',
      action: 'Set primary goal: Secure a backend development internship',
      module: 'discover',
      timestamp: 'Demo Baseline',
    },
    {
      id: 'act-3',
      action: 'Started milestone: Upgrade Python from basics to OOP & modules',
      module: 'roadmap',
      timestamp: 'Demo Baseline',
    },
  ],
  savedOpportunityIds: ['opp-backend-intern-saas'],
  customOpportunities: [],
  applicationTracker: {
    'opp-backend-intern-saas': {
      status: 'Preparing',
      notes: 'Building FastAPI + SQL project before internship cycle.',
      updatedAt: '2026-12-02',
    },
  },
  agentMessages: [],
  quizAnswers: {},
  interviewCheckedIds: [],
  updatedAt: '2026-12-02T07:30:00.000Z',
};

export function createBlankCareerDNA(): CareerDNA {
  return {
    version: 1,
    isDemoPersona: false,
    onboardingCompleted: false,
    name: '',
    academic: {
      degree: 'B.Tech',
      branch: 'CSE',
      year: 'Second year',
      cgpa: 7.5,
      institution: '',
    },
    personalDetails: {},
    interests: ['Backend Development'],
    primaryGoal: '',
    targetTrackId: 'backend-engineering',
    dailyStudyHours: 2,
    skills: [],
    projects: [],
    milestones: DEFAULT_BACKEND_MILESTONES.map((m) => ({
      ...m,
      status: 'pending',
    })),
    learningModules: DEFAULT_LEARNING_MODULES.map((lm) => ({
      ...lm,
      completedHours: 0,
      status: 'Not Started',
    })),
    achievements: [],
    activities: [],
    savedOpportunityIds: [],
    customOpportunities: [],
    applicationTracker: {},
    agentMessages: [],
    quizAnswers: {},
    interviewCheckedIds: [],
    updatedAt: new Date().toISOString(),
  };
}

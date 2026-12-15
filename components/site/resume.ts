// The resume and dossier. Facts are the ones in the December 2026 resume.

export const AVAILABILITY = 'Open to AI engineering roles, founding engineer positions and 0 to 1 builds';

export const SUMMARY =
  'Final-year Computer Science (AI and ML) student who enjoys building full-stack web applications and AI-powered products that people actually use. Hands-on with React, TypeScript, Node.js, Python and RESTful APIs, along with machine learning, NLP, computer vision and LLM integration. Has delivered live healthcare websites for real clients and led teams to two hackathon wins.';

export const PHONE = '+91 63611 09252';
export const RESUME_PDF = '/sahl-anser-masool-resume.pdf';

type Job = {
  role: string;
  organization: string;
  linkLabel?: string;
  linkUrl?: string;
  period: string;
  accent: string;
  points: string[];
};

type Study = {
  slug: string;
  title: string;
  subtitle: string;
  accent: string;
  tech: string[];
  points: string[];
};

export const EXPERIENCE: Job[] = [
  {
    role: 'Freelance full-stack web developer',
    organization: 'Wellstar Polyclinic & Diagnostic Centre',
    linkLabel: 'wellstarpolyclinic.com',
    linkUrl: 'https://wellstarpolyclinic.com',
    period: 'Nov 2026',
    accent: '#e07a3a',
    points: [
      'Designed and developed the clinic’s public website from scratch using React, TypeScript, Vite and Tailwind CSS.',
      'Organised doctor profiles, medical specialities, clinic services and diagnostic offerings into clear sections that patients can browse easily, with enquiry and appointment contact pathways built in.',
    ],
  },
  {
    role: 'AI and machine learning intern',
    organization: 'Talent Solutions New Zealand virtual internship, client: New Zealand Cricket Board',
    period: 'Sep 2026 – Nov 2026',
    accent: '#1f62e6',
    points: [
      'Worked on a machine learning project for the New Zealand Cricket Board, contributing to predictive analytics, feature engineering and model development.',
      'Analysed model outputs and turned them into interactive visualisations and dashboards that explained the findings and supported data-driven recommendations.',
    ],
  },
  {
    role: 'Freelance full-stack web developer',
    organization: 'Health-tech startup',
    linkLabel: 'www.nuhlth.ai',
    linkUrl: 'https://www.nuhlth.ai',
    period: 'Sep 2026',
    accent: '#1f8a62',
    points: [
      'Built and deployed the company’s product website in React and TypeScript, with responsive layouts that work cleanly on mobile, tablet and desktop.',
      'Created a set of reusable UI components so new pages could be put together quickly while keeping the design consistent.',
      'Embedded patient and doctor survey flows directly into the site, giving the team a simple way to gather input from both user groups.',
    ],
  },
];

export const RESUME_PROJECTS: Study[] = [
  {
    slug: 'procure-ai',
    title: 'Procure AI',
    subtitle: 'AI-assisted full-stack procurement platform',
    accent: '#e07a3a',
    tech: ['React', 'Node.js/Express', 'Supabase', 'OpenAI GPT-4o-mini', 'Algorand TestNet'],
    points: [
      'Engineered an end-to-end procurement platform with a responsive React frontend, Node.js/Express RESTful APIs and a Supabase (PostgreSQL) database.',
      'Integrated GPT-4o-mini to give users real-time procurement recommendations, alongside an automated vendor-ranking system that scores suppliers on price, rating and delivery time.',
      'Wrote Algorand TestNet payment endpoints that attach order-linked transaction notes, so every payment can be traced back to its order on the blockchain.',
    ],
  },
  {
    slug: 'truthseeker-ai',
    title: 'TruthSeeker AI',
    subtitle: 'Full-stack misinformation detection platform',
    accent: '#1f8a62',
    tech: ['React', 'Node.js', 'Python', 'REST APIs', 'NLP', 'Scikit-learn'],
    points: [
      'Developed a full-stack NLP platform that checks claims for misinformation by pulling supporting and opposing evidence from search engines, Wikipedia and news sources through REST APIs.',
      'Combined a React and Node.js interface with Python-based NLP processing (Scikit-learn) to present the evidence behind each verdict in a way users can follow.',
    ],
  },
  {
    slug: 'cropsense-ai',
    title: 'CropSense AI',
    subtitle: 'AI-powered crop monitoring web application',
    accent: '#d4532b',
    tech: ['Python', 'Streamlit', 'PyTorch', 'YOLOv8', 'OpenCV', 'Open-Meteo API'],
    points: [
      'Created an interactive crop-monitoring app with a Streamlit dashboard and a Python backend, using a YOLOv8 and OpenCV computer vision pipeline for fruit detection and ripeness analysis, plus yield estimation.',
      'Brought live weather data from the Open-Meteo API together with soil inputs to give farmers practical, easy-to-read crop insights.',
    ],
  },
  {
    slug: 'log-anomaly-detection',
    title: 'AI-powered log anomaly detection system, in progress',
    subtitle: 'Machine learning log analysis and infrastructure pipeline',
    accent: '#1f62e6',
    tech: ['Python', 'Machine Learning', 'Log Analysis'],
    points: [
      'Designing the architecture and automated data-processing pipeline for a machine learning system that flags unusual patterns in application and server logs.',
    ],
  },
];

export const RESEARCH = {
  slug: 'rare-disease-federated-learning',
  title: 'Federated learning for rare genetic-disease diagnosis',
  accent: '#5b4dcc',
  tech: ['Python', 'PyTorch', 'Graph Neural Networks', 'Federated Learning', 'Few-Shot Learning'],
  points: [
    'Developing a privacy-preserving federated learning framework that predicts rare genetic diseases from datasets spread across multiple sources, without pooling sensitive data in one place.',
    'Exploring Graph Neural Networks and few-shot learning to work around scarce biomedical data and heavy class imbalance.',
  ],
};

export const EDUCATION = [
  {
    degree: 'B.Tech, Computer Science Engineering (AI and ML)',
    institution: 'Presidency University, Bengaluru',
    period: 'Dec 2023 – 2027 (expected)',
    detail: 'CGPA: 7.5/10 (through Semester 6)',
  },
  {
    degree: 'Pre-University Course (PCMB)',
    institution: 'Aditya PU College, Bengaluru',
    period: '2021 – 2023',
    detail: '90.03%',
  },
  {
    degree: 'CBSE secondary education',
    institution: 'Nandi International School',
    period: '2021',
    detail: '88.65%',
  },
];

export const AWARDS = [
  '1st place, IIHR Chip-to-Crop National Hackathon',
  '1st place, Innovate to Incubate Innovation Challenge',
  'Finalist, Smart India Hackathon (Mini SIH 2026)',
  '2nd place, SHELeads Hackathon',
];

export const CERTIFICATIONS = [
  'GenAI-powered data analytics job simulation, Forage',
  'AWS Cloud Fundamentals',
  'Python for Beginners, Scaler Academy',
];

export const TOOLKIT = [
  { category: 'Interfaces', items: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'Vite'] },
  { category: 'Servers and APIs', items: ['Node.js', 'Express', 'Python', 'FastAPI', 'Flask', 'REST APIs'] },
  { category: 'Data', items: ['PostgreSQL', 'Supabase', 'Redis', 'SQL'] },
  { category: 'Models', items: ['PyTorch', 'TensorFlow', 'Scikit-learn', 'OpenCV', 'YOLOv8', 'NLP', 'Computer vision', 'OpenAI API'] },
  { category: 'Shipping', items: ['AWS EC2', 'Docker', 'Vercel', 'Git', 'GitHub'] },
];

// Everything the page says. All facts come from Sahl's resume (December 2026) and from Sahl himself
// (the NEET years). Edit words here; the components only lay them out.

export const EMAIL_ADDRESS = 'sahlwork43@gmail.com';
export const EMAIL = `mailto:${EMAIL_ADDRESS}`;
export const GITHUB = 'https://github.com/Gladiator2006-fz';
export const LINKEDIN = 'https://www.linkedin.com/in/sahl-anser-80255629a/';

// The journey. stage picks the particle shape while the chapter is on screen:
// 0 DNA helix, 1 loose cloud, 2 neural network, 3 helix made of network nodes.
// photo: the file name a picture can take in public/photos (see public/photos/README.md).
export type Chapter = { when: string; title: string; body: string; stage: 0 | 1 | 2 | 3; photo?: string; photoAlt?: string };

export const CHAPTERS: Chapter[] = [
  {
    when: '2021 to 2023',
    title: 'Biology first',
    body: 'Physics, chemistry, maths and biology, preparing for NEET. Cells, genetics and the human body were the plan.',
    stage: 0,
    photo: 'neet',
    photoAlt: 'Sahl during his NEET years',
  },
  {
    when: 'December 2023',
    title: 'Then I switched to AI',
    body: 'I traded NEET for a B.Tech in Computer Science, AI and ML, at Presidency University. New material: code, data, models.',
    stage: 1,
    photo: 'college',
    photoAlt: 'Sahl at Presidency University',
  },
  {
    when: 'Hackathons',
    title: 'Learning by shipping',
    body: '1st place at the IIHR Chip-to-Crop National Hackathon and the Innovate to Incubate Innovation Challenge, 2nd at SHELeads, finalist at Mini SIH 2026. Plus Procure AI, TruthSeeker AI and CropSense AI.',
    stage: 2,
    photo: 'hackathon',
    photoAlt: 'Sahl with his team at a hackathon',
  },
  {
    when: 'Freelance',
    title: 'Medicine came back, as clients',
    body: 'I designed and built websites for a polyclinic in Bengaluru and for nuhlth.ai, a health-tech startup: React, TypeScript, doctor profiles, survey flows.',
    stage: 2,
    photo: 'work',
    photoAlt: 'Sahl at work on a client website',
  },
  {
    when: 'September to November 2026',
    title: 'Machine learning for NZ Cricket',
    body: 'A virtual internship on a project for the New Zealand Cricket Board: predictive analytics, feature engineering, models and the dashboards that explain them.',
    stage: 2,
  },
  {
    when: 'Now',
    title: 'Biology, through AI',
    body: 'Final year, graduating in 2027. My research is a privacy-preserving federated learning framework for diagnosing rare genetic diseases. The NEET years were not wasted.',
    stage: 3,
    photo: 'now',
    photoAlt: 'Sahl today',
  },
];

export type ClientSite = { name: string; href: string; host: string; img: string; alt: string; what: string; stack: string };

export const CLIENT_SITES: ClientSite[] = [
  {
    name: 'Wellstar Polyclinic',
    href: 'https://wellstarpolyclinic.com/',
    host: 'wellstarpolyclinic.com',
    img: '/img/work/wellstar-home.webp',
    alt: 'The Wellstar Polyclinic home page: Multispecialty clinic, one roof, with photographs of a consultation and the clinic',
    what: 'A multispecialty clinic and diagnostic centre in Bengaluru. Doctor profiles, specialities, diagnostics and enquiry paths that end in a booking.',
    stack: 'React, TypeScript, Vite, Tailwind CSS',
  },
  {
    name: 'nuhlth.ai',
    href: 'https://www.nuhlth.ai/',
    host: 'nuhlth.ai',
    img: '/img/work/nuhlth-home.webp',
    alt: 'The nuhlth.ai home page: Health is continuous, but healthcare today is episodic',
    what: 'A health-tech startup. A responsive product site with reusable components and embedded survey flows for patients and doctors.',
    stack: 'React, TypeScript',
  },
];

export type Build = {
  name: string;
  what: string;
  behind: string;
  stack: string;
  status: 'Shipped' | 'In Progress';
  mock: 'log' | 'procure' | 'truth' | 'crop' | 'federated';
  flagship?: boolean;
  href?: string;
};

export const BUILDS: Build[] = [
  {
    name: 'Log Anomaly Detection',
    what: 'An infrastructure intelligence engine that monitors live server logs, surfaces silent anomalies in real time, and pinpoints root causes before they cascade into production outages.',
    behind: 'A machine-learning pipeline to find unusual patterns in application and server logs. I am defining its architecture now.',
    stack: 'Python, machine learning',
    status: 'In Progress',
    mock: 'log',
    flagship: true,
    href: `${GITHUB}/Log-Anomaly-Detection`,
  },
  {
    name: 'Procure AI',
    what: 'Ranks vendors by price, speed, and reliability, then logs the settlement on-chain.',
    behind: 'A procurement app that ranks vendors on price, rating and delivery time, with GPT-4o-mini recommending a pick and payments noted on Algorand TestNet.',
    stack: 'React, Node.js, Express, Supabase, OpenAI API, Algorand',
    status: 'Shipped',
    mock: 'procure',
    href: `${GITHUB}/ProcureAI`,
  },
  {
    name: 'TruthSeeker AI',
    what: 'Verifies claims against live search, news, and reference sources with cited evidence.',
    behind: 'Checks a claim against search engines, Wikipedia and news sources, and shows the evidence it found.',
    stack: 'React, Node.js, Python, NLP, scikit-learn',
    status: 'Shipped',
    mock: 'truth',
  },
  {
    name: 'CropSense AI',
    what: 'Estimates fruit count, ripeness, and harvest yield from field photos and live weather data.',
    behind: 'A crop-monitoring dashboard: fruit detection and ripeness from photos, yield estimates, live weather and soil inputs.',
    stack: 'Python, Streamlit, PyTorch, YOLOv8, OpenCV',
    status: 'Shipped',
    mock: 'crop',
  },
  {
    name: 'Rare-Disease Federated Learning',
    what: 'Trains diagnostic models across separate hospital datasets without moving patient records.',
    behind: 'Research: predicting rare genetic diseases across separate datasets without pooling the data, with graph neural networks and few-shot learning.',
    stack: 'Python, PyTorch, GNNs',
    status: 'In Progress',
    mock: 'federated',
  },
];

export const WINS = [
  { result: '1st place', event: 'IIHR Chip-to-Crop National Hackathon' },
  { result: '1st place', event: 'Innovate to Incubate Innovation Challenge' },
  { result: '2nd place', event: 'SHELeads Hackathon' },
  { result: 'Finalist', event: 'Smart India Hackathon, Mini SIH 2026' },
];

export const STUDY = [
  { what: 'B.Tech, Computer Science (AI and ML)', where: 'Presidency University, Bengaluru', when: '2023 to 2027' },
];

export const CERTIFICATES = ['GenAI-Powered Data Analytics Job Simulation, Forage', 'Python for Beginners, Scaler Academy', 'AWS Cloud Fundamentals'];

export type Tool = { name: string; icon: string; ink?: boolean };

export const TOOLBOX: { group: string; tools: Tool[] }[] = [
  {
    group: 'Interfaces',
    tools: [
      { name: 'React', icon: 'react' },
      { name: 'Next.js', icon: 'nextjs', ink: true },
      { name: 'TypeScript', icon: 'typescript' },
      { name: 'JavaScript', icon: 'javascript' },
      { name: 'Tailwind CSS', icon: 'tailwindcss' },
      { name: 'HTML5', icon: 'html-5' },
    ],
  },
  {
    group: 'Servers and data',
    tools: [
      { name: 'Node.js', icon: 'nodejs' },
      { name: 'Express', icon: 'express', ink: true },
      { name: 'Python', icon: 'python' },
      { name: 'FastAPI', icon: 'fastapi' },
      { name: 'Flask', icon: 'flask', ink: true },
      { name: 'PostgreSQL', icon: 'postgres' },
      { name: 'Supabase', icon: 'supabase' },
      { name: 'Redis', icon: 'redis' },
    ],
  },
  {
    group: 'Models',
    tools: [
      { name: 'PyTorch', icon: 'pytorch' },
      { name: 'TensorFlow', icon: 'tensorflow' },
      { name: 'scikit-learn', icon: 'scikitlearn' },
      { name: 'OpenCV', icon: 'opencv' },
      { name: 'OpenAI API', icon: 'openai', ink: true },
    ],
  },
  {
    group: 'Shipping',
    tools: [
      { name: 'Docker', icon: 'docker' },
      { name: 'AWS EC2', icon: 'aws' },
      { name: 'Vercel', icon: 'vercel', ink: true },
      { name: 'Git', icon: 'git' },
      { name: 'GitHub', icon: 'github', ink: true },
    ],
  },
];

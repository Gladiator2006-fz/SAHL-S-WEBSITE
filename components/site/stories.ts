import { GITHUB } from './content';

// The behind-the-scenes story of each build: one page each, at /projects/<slug>/.
export type Story = {
  slug: string;
  kind: 'log' | 'procure' | 'truth' | 'crop' | 'federated';
  name: string;
  status: string;
  hook: string;
  stack: string[];
  what: string;
  helps: string;
  hard: { title: string; detail: string }[];
  result: string;
  next: string;
  href?: string;
};

export const STORIES: Story[] = [
  {
    slug: 'log-anomaly-detection',
    kind: 'log',
    name: 'Log Anomaly Detection',
    status: 'Flagship · Presented & published',
    hook: 'A hospital monitor for servers: it catches silent failures in millions of log lines before they escalate.',
    stack: ['Python', 'Isolation Forest', 'HDFS logs', 'FastAPI'],
    what: 'An unsupervised pipeline that parses raw HDFS server logs into structured event sequences and scores them with Isolation Forest. It does not rely on brittle keyword rules. It learns what normal looks like and flags whatever departs from it.',
    helps: 'Engineers stop grepping through gigabytes of logs after an outage has already hit. Unusual block sequences surface early, so the root cause is found before downtime cascades.',
    hard: [
      { title: 'Noisy templates', detail: 'Parsing unstructured log templates without losing the rare error signatures that matter most.' },
      { title: 'Extreme imbalance', detail: 'Anomalies are a tiny fraction of normal traffic, so early versions raised far too many false alarms.' },
      { title: 'Fast and repeatable', detail: 'Tuning the contamination threshold and window size so inference over FastAPI stays fast and deterministic.' },
    ],
    result: 'A working end-to-end detection service on FastAPI, presented at the final academic viva alongside an IEEE research paper.',
    next: 'Streaming ingestion for live, multi-service log feeds.',
    href: `${GITHUB}/Log-Anomaly-Detection`,
  },
  {
    slug: 'procure-ai',
    kind: 'procure',
    name: 'Procure AI',
    status: 'Mini SIH finalist',
    hook: 'Smarter vendor selection: suppliers ranked on price, speed and reliability, and the settlement locked on-chain.',
    stack: ['Python', 'Multi-factor scoring', 'Algorand smart contracts', 'React'],
    what: 'A procurement engine that weighs competing suppliers on unit price, delivery speed and track record, instead of defaulting to the cheapest bid. Once a vendor is chosen, the agreement is recorded in an Algorand smart contract.',
    helps: 'It avoids the supply-chain delays that come from picking a cheap but unreliable vendor, and gives procurement teams a tamper-proof settlement trail without reconciling spreadsheets by hand.',
    hard: [
      { title: 'Apples and oranges', detail: 'Turning cost per unit, lead-time variance and reliability ratings into one fair composite score.' },
      { title: 'Off-chain to on-chain', detail: 'Designing contract state transitions so a ranking made off-chain maps cleanly to a settlement record on-chain.' },
      { title: 'The clock', detail: 'Shipping both the scoring engine and the settlement flow inside a hackathon’s time limit.' },
    ],
    result: 'Finalist at the Mini Smart India Hackathon, with a live prototype that scores multi-vendor bids and logs settlements on Algorand.',
    next: 'Live invoice feeds from ERP systems.',
    href: `${GITHUB}/ProcureAI`,
  },
  {
    slug: 'truthseeker-ai',
    kind: 'truth',
    name: 'TruthSeeker AI',
    status: 'Shipped prototype',
    hook: 'Don’t trust an AI’s guess: check the claim against real sources and read the citations yourself.',
    stack: ['Python', 'NLP', 'Retrieval pipeline', 'Citations'],
    what: 'A claim-checking pipeline. It takes a statement or a news snippet, retrieves relevant sources, weighs the evidence for and against, and returns a verdict with direct citations.',
    helps: 'It cuts through viral misinformation and confident AI hallucinations by replacing blind trust with evidence anyone can inspect. You see exactly which sources back a claim and which refute it.',
    hard: [
      { title: 'Loaded claims', detail: 'Breaking compound, emotionally worded claims into clean, searchable sub-questions without losing their meaning.' },
      { title: 'Echoes are not evidence', detail: 'Filtering low-credibility and circular snippets, so a repeated rumour is not counted as independent proof.' },
      { title: 'Every line sourced', detail: 'Forcing strict grounding, so every statement in the answer traces back to a retrieved source.' },
    ],
    result: 'A working verification prototype that returns a structured comparison of the evidence, with clickable citations.',
    next: 'Weighting sources by credibility, and faster parallel retrieval.',
  },
  {
    slug: 'cropsense-ai',
    kind: 'crop',
    name: 'CropSense AI',
    status: '1st place · IIHR and I2I',
    hook: 'Ordinary field photos and the weather, turned into fruit counts, ripeness checks and yield estimates.',
    stack: ['YOLOv8', 'OpenCV', 'XGBoost', 'Flask', 'React Native'],
    what: 'A vision and forecasting platform, built as KisaanSevak. YOLOv8 and OpenCV find and count fruit in field photos and grade ripeness; XGBoost combines that with weather data to estimate the harvest.',
    helps: 'It replaces slow, subjective orchard scouting with an estimate on a phone, so farmers can time the harvest and see a shift in yield coming before picking starts.',
    hard: [
      { title: 'Real orchards', detail: 'Heavy occlusion, fruit overlapping fruit, and harsh changes in outdoor light.' },
      { title: 'Nearly ripe vs ripe', detail: 'Separating the subtle colour and texture cues between fruit that is almost ready and fruit that is ready.' },
      { title: 'Fast in the field', detail: 'Keeping the photo-to-yield pipeline quick enough to use on a phone, over Flask and React Native.' },
    ],
    result: 'First place at both the IIHR Chip-to-Crop National Hackathon and the Innovate to Incubate Challenge, with a working mobile and ML pipeline.',
    next: 'Training data for more crop varieties.',
  },
  {
    slug: 'rare-disease-federated-learning',
    kind: 'federated',
    name: 'Rare-Disease Federated Learning',
    status: 'Research · concept',
    hook: 'Five hospitals train one diagnostic model together, and not one patient record leaves the building.',
    stack: ['Federated learning', 'PyTorch', 'Privacy-preserving ML'],
    what: 'A federated learning design for rare genetic diseases, where no single hospital has enough cases to train a reliable model alone. Each hospital trains locally and shares only the model’s weight updates with a central aggregator.',
    helps: 'Hospitals that cannot share data can still build medical AI together, which makes rare-disease detection possible without centralising sensitive records.',
    hard: [
      { title: 'Different patients', detail: 'Each hospital sees different demographics and different counts of rare cases, so the data is far from uniform.' },
      { title: 'Leaky gradients', detail: 'Making sure a shared update cannot be reverse-engineered back to an individual patient.' },
      { title: 'Uneven nodes', detail: 'Balancing communication cost against stable convergence when the hospitals differ in size and speed.' },
    ],
    result: 'An active research project, with an architectural prototype that simulates federated rounds across several hospitals.',
    next: 'Benchmarking differential-privacy budgets and convergence on split clinical datasets.',
  },
];

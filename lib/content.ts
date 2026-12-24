/**
 * Every fact on this site lives here.
 *
 * Sourcing rules from the experience writeup:
 *  - Real numbers only where a real number exists.
 *  - Self-reported figures say "reported". Projections say "projected".
 *  - Never count output (endpoints, tools, lines) as impact.
 *
 * Deliberately absent, per that doc's confidentiality section:
 *  - Any JPMorgan internal developer-environment or auth architecture.
 *  - The Loan Navigator pilot headcount and cycle-time projection.
 *  - Any phrasing that calls Devvy "in production" at the bank.
 */

export const profile = {
  name: "Uzair Beg",
  handle: "uzi101",
  role: "Systems & Applied AI Engineer",
  location: "SF",
  status: "Seeking work that excites me",
  tagline:
    "I build the stuff that has to be fast and can't fall over. GPU inference infrastructure, payments and agent systems at JPMorgan, edge inference at an NSF lab, and Linux kernel work on io_uring.",
  email: "uzairbeg11@gmail.com",
  phone: "440-412-6300",
  links: {
    github: "https://github.com/uzi101",
    linkedin: "https://linkedin.com/in/uzair-beg",
    calendly: "https://calendly.com/uzairbeg11/30min",
  },
} as const;

export const stats = [
  { value: "200+", label: "engineers on Devvy", note: "in pilot, JPMC" },
  { value: "~93%", label: "less migration effort", note: "Chase payment teams" },
  { value: "20+", label: "clinics running Paws AI", note: "founding engineer" },
] as const;

export type Experience = {
  company: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  /** Monogram + tint stand in for a company logo — no external image requests. */
  logo: { mark: string; tint: string };
  /** The judgment, not the task. */
  call?: { headline: string; body: string };
  /** `**bold**` marks the terms worth skimming for. */
  bullets: string[];
  stack: string[];
  href?: string;
};

export const experience: Experience[] = [
  {
    company: "ManyKind AI",
    role: "Software Engineering Intern",
    period: "Sep – Nov 2026",
    location: "San Francisco, CA",
    logo: { mark: "MK", tint: "#A78BFA" },
    summary: "GPU inference infrastructure.",
    bullets: [
      "**NVIDIA Triton** model caching, **Kubernetes** GPU node isolation, and usage and cost telemetry.",
    ],
    stack: ["NVIDIA Triton", "Kubernetes", "GPU Inference"],
  },
  {
    company: "JPMorgan Chase & Co.",
    role: "Software Engineering Intern",
    period: "Jun – Aug 2026",
    location: "Columbus, OH",
    logo: { mark: "JPM", tint: "#7BA7D7" },
    summary: "Agent runtime, MCP integration layer, and evaluation infrastructure for Devvy, an internal coding agent.",
    bullets: [
      "Architected the **Model Context Protocol** layer and checkpointed goal state machine for **Devvy**, a coding agent in daily use by **200+ engineers** in pilot, keeping unattended runs alive **10+ hours** across model rate limits.",
      "Cut Devvy's full eval suite from **30 hours to 35 minutes** by building a harness of **400** replayed internal tickets graded by each repo's own hidden tests, gating every release and catching **5 regressions** before they shipped.",
      "Made agent runs crash-tolerant with an event-sourced step log, idempotency keys, and lease fencing, completing **99.4%** of runs across **10,000** injected process kills with zero duplicated side effects.",
    ],
    stack: ["MCP", "Agent Runtime", "Evaluation"],
  },
  {
    company: "Ohio State University, ICICLE (NSF AI Institute)",
    role: "Undergraduate Researcher",
    period: "Jan – May 2026",
    location: "Columbus, OH",
    logo: { mark: "OSU", tint: "#D64545" },
    summary: "Edge vision inference on an NVIDIA Jetson AGX Orin.",
    call: {
      headline: "The slowdown was image loading, not the model",
      body: "Profiling ResNet50 showed preprocessing took up to 64% of run time, and JPEG decoding up to 87% of preprocessing.",
    },
    bullets: [
      "Traced slow vision inference on an **NVIDIA Jetson AGX Orin** to image loading by profiling **ResNet50**.",
      "Raised **ResNet50** throughput **30%** (383 to 498 images/s) at 2560×1440 over the best CPU-decoding design by running 3 **INT8 TensorRT** pipelines in parallel on the GPU and splitting JPEG decoding between the CPU and **NVJPEG** hardware.",
    ],
    stack: ["C++", "CUDA", "TensorRT", "NVJPEG", "Jetson AGX Orin"],
  },
  {
    company: "JPMorgan Chase & Co.",
    role: "Software Engineering Intern",
    period: "Jun – Aug 2025",
    location: "Columbus, OH",
    logo: { mark: "JPM", tint: "#7BA7D7" },
    summary: "Core Payments Infrastructure. Every Chase payment routes through it — Zelle, wires, all of it.",
    call: {
      headline: "Deleted the service I proposed",
      body: "I pitched a connector microservice and prototyped it on EC2. Benchmarked it: HTTP serialization was pure overhead. gRPC was faster, still not free. The layer only did stateless validation — so a network hop bought nothing and added a failure domain to a path that had to hold 99.9%. I made it a library instead.",
    },
    bullets: [
      "Architected a distributed middleware abstraction decoupling legacy **Core Payment Systems** from the new **Payment Instruction Manager**, shipped as a shared **Java** library that teams link directly into their codebase — handling validation, request transformation, and PIM compatibility in-process across dozens of dependent services, cutting cross-team migration effort **~93%**.",
      "Prototyped and benchmarked the alternatives first: a **Spring Boot** connector microservice on **AWS EC2**, then **gRPC** over **HTTP/2** with **Protobuf** serialization, measured against a mock Create Transaction path and rejected on serialization and network overhead.",
      "Held **sub-100ms** latency and **99.9%** availability targets across **Zelle** and wire transfer flows, with invalid requests failing fast before ever reaching the core system.",
    ],
    stack: ["Java", "Spring Boot", "gRPC", "Protobuf", "AWS"],
  },
  {
    company: "Paws AI",
    role: "Founding Engineer",
    period: "Aug 2024 – May 2025",
    location: "Remote",
    logo: { mark: "PAW", tint: "#4ECDC4" },
    summary: "Vet documentation platform. Four-person startup, zero to production. I owned the backend.",
    call: {
      headline: "The cache was a symptom",
      body: "Firestore bills per document read and can't join, so one patient-history view fanned out into dozens of reads. I put an LRU and Redis in front of it and cut queries 65%. That worked, but I was caching around a data model that couldn't express the query — so I moved us to Postgres, where one query replaced the fanout and per-clinic isolation lived in row-level security instead of a rules file I couldn't test.",
    },
    bullets: [
      "Architected a multi-tenant **FastAPI** and **PostgreSQL** platform with **RBAC** and per-clinic data isolation for clinical records, migrating the system off **Firestore** and taking the backend zero to production as founding engineer at a four-person startup.",
      "Built a two-tier caching layer combining an in-process **LRU** cache with **Redis**, alongside **SQL** query optimization over vector embeddings and **PostgreSQL** patient data, cutting database queries by **~65%**.",
      "Served **20+ veterinary clinics** from one multi-tenant **FastAPI** backend, holding **200+** concurrent **WebSocket** sessions under **200 ms** with connection pooling and isolating each clinic's data with **PostgreSQL** row-level security.",
    ],
    stack: ["Python", "FastAPI", "PostgreSQL", "Redis", "WebSockets"],
  },
];

export type Project = {
  name: string;
  kind: string;
  period: string;
  blurb: string;
  stack: string[];
  href?: string;
  status?: { label: string; tone: "live" | "amber" | "muted" };
};

export const projects: Project[] = [
  {
    name: "Kalshi Market Maker",
    kind: "C++, Linux",
    period: "Nov 2026 – Present",
    blurb:
      "Market-making engine built from raw sockets up: an epoll event loop, OpenSSL TLS, RFC 6455 WebSockets, and a hand-written SBE decoder checked against JSON. Split into venue adapters, swappable strategies, and shared risk, with a hot path designed around no locks, allocation, or disk I/O and a microsecond-level p99 target.",
    stack: ["C++", "Linux", "epoll", "OpenSSL", "WebSockets", "SBE"],
    status: { label: "In progress", tone: "live" },
  },
  {
    name: "Linux io_uring",
    kind: "C",
    period: "Aug – Oct 2026",
    blurb:
      "Three-patch series posted as a public RFC: a dedicated io_rsrc_node slab cache, bulk refill on allocation miss, and a sized prefill when a file table is registered empty. It started from an 11.6% fixed-file install regression, where a first fill of a sparse table always misses the 128-entry node cache.",
    stack: ["C", "Linux Kernel", "io_uring"],
    href: "https://lore.kernel.org/io-uring/20260914092049.130079-1-uzairbeg11@gmail.com/T/",
    status: { label: "RFC on lore", tone: "live" },
  },
  {
    name: "QuantLib",
    kind: "C++ · PR #2367",
    period: "Nov 2025",
    blurb:
      "Added fixed-vs-floating support to the const-notional cross-currency basis swap rate helper, fixed per-leg collateral discounting, and replaced weak assertions with par round-trip tests. Merged into release 1.41 through four rounds of maintainer review.",
    stack: ["C++", "Quant Finance"],
    href: "https://github.com/lballabio/QuantLib",
    status: { label: "Merged in v1.41", tone: "live" },
  },
];

export const education = [
  {
    school: "Georgia Institute of Technology",
    degree: "M.S. in Computer Science",
    period: "Expected Dec 2028",
  },
  {
    school: "The Ohio State University",
    degree: "B.S. in Computer Science and Engineering",
    period: "Dec 2026",
  },
];

export const now = [
  "Building a C++ market-making engine for Kalshi",
  "B.S. CS at Ohio State, Dec 2026",
  "Incoming M.S. CS at Georgia Tech",
];

export const about = [
  "B.S. in Computer Science and Engineering at Ohio State, incoming M.S. in Computer Science at Georgia Tech. Most of what I've built sits under the product — a payments path that couldn't take another failure domain, an inference pipeline with 8 GB to work with, an agent runtime that has to check its own work.",
  "I like problems where the honest answer is a tradeoff. The best thing I shipped at JPMorgan was a service I talked myself out of building.",
  "Outside that: lifting, soccer, and unreasonable hours of poker \u2660 (net negative, thanks for asking).",
];

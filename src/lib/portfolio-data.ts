import type { ContainerId } from "./depot-data";

export type Locale = "vi" | "en";

export type ProjectCategory = "all" | "fullstack" | "frontend" | "backend";

export interface LocalizedText {
  vi: string;
  en: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  tagline: LocalizedText;
  category: Exclude<ProjectCategory, "all">;
  year: string;
  role: LocalizedText;
  summary: LocalizedText;
  highlights: {
    vi: string[];
    en: string[];
  };
  metrics: Array<{
    value: string;
    label: LocalizedText;
  }>;
  stack: string[];
  liveUrl: string;
  repoUrl: string;
}

export interface ExperienceItem {
  period: string;
  role: LocalizedText;
  company: string;
  location: string;
  summary: LocalizedText;
  stack: string[];
}

export interface CapabilityItem {
  code: string;
  title: LocalizedText;
  description: LocalizedText;
  deliverables: {
    vi: string[];
    en: string[];
  };
}

export interface ProcessStep {
  step: string;
  title: LocalizedText;
  description: LocalizedText;
  output: LocalizedText;
}

export interface SkillGroup {
  id: string;
  label: LocalizedText;
  items: Array<{
    name: string;
    note: LocalizedText;
    primary?: boolean;
  }>;
}

export interface ArchiveItem {
  year: string;
  name: string;
  kind: LocalizedText;
  description: LocalizedText;
  stack: string[];
  url: string;
}

export interface ContainerCardCopy {
  eyebrow: string;
  titleLead: string;
  titleAccent: string;
  body?: string;
  chips?: string[];
  ctaLabel: string;
  mail?: string;
}

/**
 * ============================================================================
 * NGÔ DUY — FULLSTACK DEVELOPER PORTFOLIO DATA
 * Bạn có thể chỉnh sửa toàn bộ thông tin cá nhân, dự án, kinh nghiệm,
 * tech stack và liên hệ ngay tại file này.
 * ============================================================================
 */
export const PROFILE = {
  name: "Ngô Duy",
  brand: "ngô duy",
  role: {
    vi: "Lập trình viên Fullstack",
    en: "Fullstack Developer",
  },
  location: {
    vi: "TP. Hồ Chí Minh, Việt Nam",
    en: "Ho Chi Minh City, Vietnam",
  },
  availability: {
    vi: "Sẵn sàng cho Full-time & Freelance",
    en: "Open to Full-time & Freelance",
  },
  email: "hello@ngoduy.dev",
  eyebrow: {
    vi: "NGÔ DUY · FULLSTACK DEV · 7 CONTAINERS · 2026",
    en: "NGÔ DUY · FULLSTACK DEV · 7 CONTAINERS · 2026",
  },
  pill: {
    vi: "CHỌN 1 CONTAINER ↓",
    en: "PICK A CONTAINER ↓",
  },
  socials: [
    { label: "GitHub", href: "https://github.com/ngoduy-dev", handle: "@ngoduy-dev" },
    { label: "LinkedIn", href: "https://linkedin.com/in/ngoduy-dev", handle: "/in/ngoduy-dev" },
    { label: "X / Twitter", href: "https://x.com/ngoduy_dev", handle: "@ngoduy_dev" },
  ],
  stats: [
    {
      value: "5+",
      label: { vi: "Năm kinh nghiệm", en: "Years Experience" },
    },
    {
      value: "24+",
      label: { vi: "Sản phẩm đã ship", en: "Shipped Products" },
    },
    {
      value: "99.9%",
      label: { vi: "Độ ổn định hệ thống", en: "Production Uptime" },
    },
  ],
  bio: {
    vi: "Tôi là Ngô Duy — lập trình viên Fullstack chuyên xây dựng ứng dụng web hoàn chỉnh từ giao diện mượt mà (React, Next.js, TypeScript) đến kiến trúc backend bền bỉ (Node.js, Go, PostgreSQL, Docker). Tôi thích biến những bài toán phức tạp thành sản phẩm rõ ràng, nhanh và dễ mở rộng.",
    en: "I’m Ngô Duy — a Fullstack Developer crafting end-to-end web products, from responsive interfaces (React, Next.js, TypeScript) to resilient backend systems (Node.js, Go, PostgreSQL, Docker). I focus on turning complex workflows into fast, maintainable software.",
  },
  education: {
    degree: {
      vi: "Cử nhân Kỹ thuật Phần mềm",
      en: "B.Eng. in Software Engineering",
    },
    school: "Đại học Công nghệ Thông tin (UIT - VNUHCM)",
    period: "2017 — 2021",
  },
};

export const EXPERIENCES: ExperienceItem[] = [
  {
    period: "2024 — Hiện tại",
    role: {
      vi: "Senior Fullstack Engineer",
      en: "Senior Fullstack Engineer",
    },
    company: "NovaScale Tech",
    location: "TP. HCM (Hybrid)",
    summary: {
      vi: "Thiết kế kiến trúc micro-frontend & API gateway phục vụ 150k+ người dùng hoạt động hàng tháng; tối ưu truy vấn PostgreSQL giảm 62% độ trễ P95.",
      en: "Architected micro-frontends and API gateway serving 150k+ MAU; tuned PostgreSQL queries and Redis caching to cut P95 latency by 62%.",
    },
    stack: ["Next.js", "TypeScript", "NestJS", "PostgreSQL", "Redis", "Docker"],
  },
  {
    period: "2022 — 2024",
    role: {
      vi: "Fullstack Developer",
      en: "Fullstack Developer",
    },
    company: "FinFlow Studio",
    location: "TP. HCM",
    summary: {
      vi: "Phát triển hệ thống thanh toán đối soát thời gian thực, dashboard phân tích giao dịch và quy trình CI/CD tự động hóa trên AWS.",
      en: "Built real-time payment reconciliation pipelines, merchant analytics dashboards, and automated CI/CD workflows on AWS.",
    },
    stack: ["React", "Node.js", "Go", "GraphQL", "AWS", "Terraform"],
  },
  {
    period: "2021 — 2022",
    role: {
      vi: "Software Engineer",
      en: "Software Engineer",
    },
    company: "PixelCraft Digital",
    location: "TP. HCM",
    summary: {
      vi: "Xây dựng design system nội bộ, cổng thông tin khách hàng và RESTful API cho các dự án thương mại điện tử và SaaS.",
      en: "Delivered internal design systems, customer portals, and RESTful services across e-commerce and B2B SaaS products.",
    },
    stack: ["TypeScript", "React", "Express", "MongoDB", "Tailwind CSS"],
  },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    code: "01",
    title: {
      vi: "Kiến trúc Frontend & UI",
      en: "Frontend Architecture & UI",
    },
    description: {
      vi: "Giao diện phản hồi nhanh, chuẩn accessibility, animation mượt và tối ưu Core Web Vitals.",
      en: "Responsive, accessible interfaces with crisp motion, interactive 3D/Canvas, and high Core Web Vitals.",
    },
    deliverables: {
      vi: ["Next.js App Router & SSR/ISR", "Design System & Component Library", "Three.js / WebGL tương tác"],
      en: ["Next.js App Router & SSR/ISR", "Design Systems & Component Kits", "Interactive Three.js / WebGL"],
    },
  },
  {
    code: "02",
    title: {
      vi: "Backend & Hệ thống phân tán",
      en: "Backend & Distributed APIs",
    },
    description: {
      vi: "API an toàn, type-safe từ database tới client, chịu tải cao và dễ bảo trì.",
      en: "Type-safe APIs, idempotent background jobs, real-time sockets, and resilient service boundaries.",
    },
    deliverables: {
      vi: ["REST, GraphQL & WebSocket", "Auth (JWT, OAuth2, RBAC)", "Message Queue & Worker"],
      en: ["REST, GraphQL & WebSockets", "Auth (JWT, OAuth2, RBAC)", "Queues & Event Workers"],
    },
  },
  {
    code: "03",
    title: {
      vi: "Database & Cloud DevOps",
      en: "Database & Cloud DevOps",
    },
    description: {
      vi: "Thiết kế schema tối ưu, chiến lược caching đa tầng và triển khai zero-downtime.",
      en: "Schema modeling, multi-layer caching, container orchestration, and automated observability.",
    },
    deliverables: {
      vi: ["PostgreSQL, Redis & Indexing", "Docker, K8s & GitHub Actions", "Logging, Metrics & Alerting"],
      en: ["PostgreSQL, Redis & Tuning", "Docker, K8s & GitHub Actions", "Tracing, Metrics & Alerts"],
    },
  },
  {
    code: "04",
    title: {
      vi: "Tư duy Sản phẩm End-to-End",
      en: "End-to-End Product Delivery",
    },
    description: {
      vi: "Đồng hành từ khâu làm rõ nghiệp vụ, dựng MVP nhanh đến tối ưu vận hành thực tế.",
      en: "Bridging product discovery, rapid prototyping, production hardening, and post-launch iteration.",
    },
    deliverables: {
      vi: ["System Design & Tech Spec", "Code Review & Testing (E2E/Unit)", "Tối ưu hiệu năng & chi phí cloud"],
      en: ["System Design & RFCs", "Automated Unit & E2E Tests", "Performance & Cost Audits"],
    },
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "velocepay",
    title: "VelocePay Ledger",
    tagline: {
      vi: "Nền tảng đối soát thanh toán & dashboard merchant thời gian thực",
      en: "Real-time payment reconciliation & merchant analytics platform",
    },
    category: "fullstack",
    year: "2026",
    role: {
      vi: "Lead Fullstack Developer",
      en: "Lead Fullstack Developer",
    },
    summary: {
      vi: "Hệ thống xử lý webhook thanh toán đa cổng với cơ chế idempotency, ledger kế toán kép và giao diện theo dõi dòng tiền tức thời cho doanh nghiệp vừa và nhỏ.",
      en: "Multi-gateway payment webhook engine with strict idempotency, double-entry ledger storage, and live cashflow dashboards for SMB merchants.",
    },
    highlights: {
      vi: [
        "Xử lý 12.000+ giao dịch/ngày với độ trễ API trung bình dưới 95ms",
        "Hàng đợi Redis Streams chống trùng lặp webhook khi nhà cung cấp retry",
        "Dashboard Next.js hỗ trợ lọc hàng trăm nghìn bản ghi và xuất báo cáo tức thì",
      ],
      en: [
        "Processes 12,000+ daily transactions with sub-95ms median API latency",
        "Redis Streams worker guarantees idempotent webhook processing under retries",
        "Virtualised Next.js ledger table with instant CSV/PDF reconciliation exports",
      ],
    },
    metrics: [
      { value: "12k+", label: { vi: "Giao dịch / ngày", en: "Daily Txns" } },
      { value: "<95ms", label: { vi: "Độ trễ P50", en: "P50 Latency" } },
      { value: "99.98%", label: { vi: "Tỉ lệ thành công", en: "Success Rate" } },
    ],
    stack: ["Next.js", "TypeScript", "NestJS", "PostgreSQL", "Redis", "Docker"],
    liveUrl: "https://velocepay.ngoduy.dev",
    repoUrl: "https://github.com/ngoduy-dev/velocepay-ledger",
  },
  {
    id: "kargotrack",
    title: "KargoTrack 3D Yard",
    tagline: {
      vi: "Hệ thống giám sát bãi container & telemetry cảng thông minh",
      en: "Smart container yard telemetry & 3D dispatch visualization",
    },
    category: "frontend",
    year: "2025",
    role: {
      vi: "Fullstack & 3D Web Engineer",
      en: "Fullstack & 3D Web Engineer",
    },
    summary: {
      vi: "Ứng dụng trực quan hóa vị trí container theo thời gian thực trên nền tảng WebGL/Three.js kết hợp backend Go thu nhận tín hiệu IoT qua WebSocket.",
      en: "Live WebGL/Three.js yard twin synchronized with a Go WebSocket telemetry backend tracking crane movements and container status.",
    },
    highlights: {
      vi: [
        "Render mượt 60fps hàng trăm container và cần trục trên trình duyệt",
        "Streaming telemetry qua WebSocket & TimescaleDB lưu lịch sử trạng thái",
        "Cảnh báo lệch lịch trình và tối ưu lộ trình bốc xếp giảm 18% thời gian chờ",
      ],
      en: [
        "Instanced Three.js rendering at 60fps across hundreds of stacked containers",
        "Go WebSocket fan-out backed by TimescaleDB time-series compression",
        "Automated bay conflict alerts reducing crane idle wait time by 18%",
      ],
    },
    metrics: [
      { value: "60 FPS", label: { vi: "WebGL Viewport", en: "WebGL Viewport" } },
      { value: "-18%", label: { vi: "Thời gian chờ", en: "Wait Reduction" } },
      { value: "5k/s", label: { vi: "Sự kiện IoT", en: "IoT Events/s" } },
    ],
    stack: ["React", "Three.js", "TypeScript", "Go", "TimescaleDB", "WebSocket"],
    liveUrl: "https://kargotrack.ngoduy.dev",
    repoUrl: "https://github.com/ngoduy-dev/kargotrack-yard",
  },
  {
    id: "carepulse",
    title: "CarePulse Portal",
    tagline: {
      vi: "Cổng khám bệnh từ xa, đặt lịch & hồ sơ bệnh án điện tử",
      en: "Telehealth scheduling, video consultation & EHR patient portal",
    },
    category: "fullstack",
    year: "2025",
    role: {
      vi: "Fullstack Engineer",
      en: "Fullstack Engineer",
    },
    summary: {
      vi: "Nền tảng kết nối bác sĩ và bệnh nhân với phân quyền RBAC chặt chẽ, phòng khám video WebRTC và lịch hẹn tự động nhắc nhở.",
      en: "Doctor-patient telehealth suite featuring strict RBAC, peer-to-peer WebRTC consult rooms, and automated calendar reminders.",
    },
    highlights: {
      vi: [
        "Phòng khám video WebRTC ổn định ngay cả trên mạng di động băng thông thấp",
        "Phân quyền chi tiết theo vai trò (Bác sĩ, Điều dưỡng, Bệnh nhân, Admin)",
        "GraphQL API tích hợp Prisma ORM và kiểm thử E2E bằng Playwright",
      ],
      en: [
        "Adaptive WebRTC consult rooms resilient on low-bandwidth mobile networks",
        "Granular RBAC audit trail for doctors, nurses, patients, and clinic admins",
        "GraphQL API with Prisma ORM and full Playwright E2E test coverage",
      ],
    },
    metrics: [
      { value: "35k+", label: { vi: "Lượt khám", en: "Consults" } },
      { value: "4.9★", label: { vi: "Đánh giá UX", en: "UX Rating" } },
      { value: "94%", label: { vi: "Test Coverage", en: "Test Coverage" } },
    ],
    stack: ["Next.js", "GraphQL", "Node.js", "PostgreSQL", "WebRTC", "Playwright"],
    liveUrl: "https://carepulse.ngoduy.dev",
    repoUrl: "https://github.com/ngoduy-dev/carepulse-portal",
  },
  {
    id: "syncforge",
    title: "SyncForge API Studio",
    tagline: {
      vi: "Trình soạn thảo tài liệu API & cộng tác thời gian thực cho đội dev",
      en: "Collaborative OpenAPI workspace & real-time engineering docs",
    },
    category: "backend",
    year: "2024",
    role: {
      vi: "Creator & Core Maintainer",
      en: "Creator & Core Maintainer",
    },
    summary: {
      vi: "Công cụ cho phép nhiều lập trình viên cùng chỉnh sửa spec OpenAPI theo cơ chế CRDT (Yjs) và test endpoint trực tiếp ngay trên trình duyệt.",
      en: "Multiplayer OpenAPI editor powered by Yjs CRDTs with an embedded edge proxy playground and instant mock server generation.",
    },
    highlights: {
      vi: [
        "Đồng bộ trạng thái đa người dùng không xung đột với Yjs & WebSocket",
        "Sinh mock server tức thì từ OpenAPI 3.1 schema trong chưa đầy 1 giây",
        "Triển khai nhẹ trên Fastify + LibSQL/Turso tại edge",
      ],
      en: [
        "Conflict-free multiplayer editing via Yjs CRDT over WebSockets",
        "Instant mock endpoint provisioning from OpenAPI 3.1 specs under 1s",
        "Lightweight Fastify + Turso edge persistence with GitHub sync",
      ],
    },
    metrics: [
      { value: "<1s", label: { vi: "Khởi tạo Mock", en: "Mock Spin-up" } },
      { value: "1.4k", label: { vi: "GitHub Stars", en: "GitHub Stars" } },
      { value: "CRDT", label: { vi: "Realtime Sync", en: "Realtime Sync" } },
    ],
    stack: ["TypeScript", "React", "Fastify", "Yjs", "Turso", "Cloudflare"],
    liveUrl: "https://syncforge.ngoduy.dev",
    repoUrl: "https://github.com/ngoduy-dev/syncforge-studio",
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: "01",
    title: {
      vi: "Phân tích & Kiến trúc Hệ thống",
      en: "Discovery & System Architecture",
    },
    description: {
      vi: "Làm rõ bài toán nghiệp vụ, xác định ranh giới dữ liệu, thiết kế schema database và hợp đồng API trước khi viết dòng code đầu tiên.",
      en: "Clarify domain constraints, model the database schema, and lock API contracts before writing production code.",
    },
    output: {
      vi: "Đầu ra: Tech Spec, ERD & API Contract",
      en: "Output: Tech Spec, ERD & API Contract",
    },
  },
  {
    step: "02",
    title: {
      vi: "Prototype & Tinh chỉnh Trải nghiệm",
      en: "Rapid Prototype & UI Craft",
    },
    description: {
      vi: "Dựng nhanh luồng tương tác cốt lõi, kiểm chứng trải nghiệm người dùng trên cả desktop và mobile, chuẩn hóa design tokens.",
      en: "Build interactive slices early, validate desktop and mobile ergonomics, and establish reusable design tokens.",
    },
    output: {
      vi: "Đầu ra: Interactive UI & Component Spec",
      en: "Output: Interactive UI & Component Spec",
    },
  },
  {
    step: "03",
    title: {
      vi: "Phát triển Fullstack & Kiểm thử",
      en: "Type-Safe Build & Testing",
    },
    description: {
      vi: "Code song song frontend & backend với TypeScript end-to-end, tích hợp unit test, integration test và CI checks tự động.",
      en: "Implement frontend and backend with shared TypeScript contracts, backed by automated unit, API, and E2E tests.",
    },
    output: {
      vi: "Đầu ra: Clean PRs & Automated Test Suite",
      en: "Output: Clean PRs & Automated Test Suite",
    },
  },
  {
    step: "04",
    title: {
      vi: "Triển khai, Đo lường & Tối ưu",
      en: "Ship, Observe & Optimize",
    },
    description: {
      vi: "Triển khai qua Docker/CI-CD không gián đoạn, gắn telemetry theo dõi lỗi & hiệu năng thực tế để liên tục cải tiến.",
      en: "Zero-downtime deployment via Docker/CI, wired with structured logs, error tracking, and Core Web Vitals telemetry.",
    },
    output: {
      vi: "Đầu ra: Production Release & Observability",
      en: "Output: Production Release & Observability",
    },
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "frontend",
    label: { vi: "Frontend & Tương tác", en: "Frontend & Interactive" },
    items: [
      { name: "TypeScript", note: { vi: "Ngôn ngữ chính end-to-end", en: "Primary end-to-end language" }, primary: true },
      { name: "React 19 / Next.js", note: { vi: "App Router, SSR, RSC", en: "App Router, SSR, RSC" }, primary: true },
      { name: "Tailwind CSS", note: { vi: "Design tokens & UI nhanh", en: "Design tokens & rapid UI" } },
      { name: "Three.js / WebGL", note: { vi: "3D viewport & shaders", en: "3D scenes & shaders" } },
      { name: "TanStack Query / Zustand", note: { vi: "Quản lý state & cache", en: "Client state & caching" } },
    ],
  },
  {
    id: "backend",
    label: { vi: "Backend & APIs", en: "Backend & APIs" },
    items: [
      { name: "Node.js / NestJS", note: { vi: "Modular services & microservices", en: "Modular & microservices" }, primary: true },
      { name: "Go (Golang)", note: { vi: "High-throughput & WebSocket", en: "High-throughput & WebSocket" }, primary: true },
      { name: "Fastify / Express", note: { vi: "Lightweight REST APIs", en: "Lightweight REST APIs" } },
      { name: "GraphQL & tRPC", note: { vi: "Type-safe API contracts", en: "Type-safe API contracts" } },
      { name: "Python (FastAPI)", note: { vi: "Automation & AI integration", en: "Automation & AI workers" } },
    ],
  },
  {
    id: "data",
    label: { vi: "Database & Messaging", en: "Database & Messaging" },
    items: [
      { name: "PostgreSQL", note: { vi: "Indexing, JSONB, Timescale", en: "Indexing, JSONB, Timescale" }, primary: true },
      { name: "Redis", note: { vi: "Caching, Streams, Rate limit", en: "Caching, Streams, Pub/Sub" }, primary: true },
      { name: "Prisma / Drizzle ORM", note: { vi: "Migrations & query safety", en: "Migrations & query safety" } },
      { name: "MongoDB", note: { vi: "Flexible document stores", en: "Flexible document stores" } },
    ],
  },
  {
    id: "devops",
    label: { vi: "Cloud, DevOps & Testing", en: "Cloud, DevOps & Testing" },
    items: [
      { name: "Docker & Compose", note: { vi: "Container hóa đồng nhất", en: "Reproducible containers" }, primary: true },
      { name: "GitHub Actions CI/CD", note: { vi: "Build, test & deploy tự động", en: "Automated pipelines" }, primary: true },
      { name: "AWS / Cloudflare / Vercel", note: { vi: "Compute, CDN & Edge", en: "Compute, CDN & Edge" } },
      { name: "Playwright & Vitest", note: { vi: "Kiểm thử E2E & Unit", en: "E2E & Unit testing" } },
    ],
  },
];

export const ARCHIVE_ITEMS: ArchiveItem[] = [
  {
    year: "2026",
    name: "pg-query-lens",
    kind: { vi: "CLI / Open Source", en: "CLI / Open Source" },
    description: {
      vi: "Công cụ phân tích EXPLAIN ANALYZE của PostgreSQL ngay trên terminal với gợi ý index trực quan.",
      en: "Terminal visualizer for PostgreSQL EXPLAIN ANALYZE plans with actionable index hints.",
    },
    stack: ["Go", "PostgreSQL", "TUI"],
    url: "https://github.com/ngoduy-dev/pg-query-lens",
  },
  {
    year: "2025",
    name: "vi-slugify-edge",
    kind: { vi: "NPM Package", en: "NPM Package" },
    description: {
      vi: "Thư viện chuẩn hóa dấu tiếng Việt sang URL slug siêu nhẹ (0 dependency, < 1KB) cho Edge Runtime.",
      en: "Zero-dependency Vietnamese diacritic & URL slug normalizer (<1KB) built for Edge runtimes.",
    },
    stack: ["TypeScript", "Vitest"],
    url: "https://github.com/ngoduy-dev/vi-slugify-edge",
  },
  {
    year: "2024",
    name: "cron-pulse",
    kind: { vi: "Side Project", en: "Side Project" },
    description: {
      vi: "Dịch vụ theo dõi heartbeat cho cronjob & worker nội bộ, gửi cảnh báo qua Telegram/Slack khi trễ nhịp.",
      en: "Lightweight heartbeat monitor for background cron jobs with instant Telegram & Slack alerts.",
    },
    stack: ["Next.js", "SQLite", "Cloudflare Workers"],
    url: "https://github.com/ngoduy-dev/cron-pulse",
  },
  {
    year: "2023",
    name: "depot-shader-lab",
    kind: { vi: "WebGL Experiment", en: "WebGL Experiment" },
    description: {
      vi: "Bộ thử nghiệm vật liệu tôn lượn sóng, ánh sáng mềm và vật lý xếp chồng cho giao diện 3D trên web.",
      en: "Shader & procedural corrugated-metal studies exploring playful 3D typography on the web.",
    },
    stack: ["Three.js", "GLSL", "TypeScript"],
    url: "https://github.com/ngoduy-dev/depot-shader-lab",
  },
];

export const CONTAINER_CARDS: Record<ContainerId, Record<Locale, ContainerCardCopy>> = {
  about: {
    vi: {
      eyebrow: "01 / GIỚI THIỆU",
      titleLead: "Xin chào, tôi là",
      titleAccent: "Ngô Duy.",
      body: "Fullstack Developer tại TP. HCM — kết hợp UI tinh gọn với backend TypeScript, Go & PostgreSQL bền bỉ.",
      ctaLabel: "Xem hồ sơ & kinh nghiệm →",
    },
    en: {
      eyebrow: "01 / ABOUT ME",
      titleLead: "Hi, I’m",
      titleAccent: "Ngô Duy.",
      body: "Fullstack Developer crafting crisp frontend interfaces and resilient TypeScript, Go & PostgreSQL systems.",
      ctaLabel: "Read bio & timeline →",
    },
  },
  do: {
    vi: {
      eyebrow: "02 / CHUYÊN MÔN",
      titleLead: "Xây dựng",
      titleAccent: "trọn vẹn.",
      chips: ["Frontend & 3D", "Backend APIs", "PostgreSQL & Redis", "Cloud DevOps"],
      ctaLabel: "Xem năng lực chi tiết →",
    },
    en: {
      eyebrow: "02 / WHAT I DO",
      titleLead: "Fullstack",
      titleAccent: "craft.",
      chips: ["Frontend & 3D", "Backend APIs", "PostgreSQL & Redis", "Cloud DevOps"],
      ctaLabel: "Explore capabilities →",
    },
  },
  work: {
    vi: {
      eyebrow: "03 / DỰ ÁN TIÊU BIỂU",
      titleLead: "Sản phẩm",
      titleAccent: "đã ship.",
      chips: ["VelocePay Ledger", "KargoTrack 3D", "CarePulse Portal", "SyncForge Studio"],
      ctaLabel: "Mở toàn bộ case studies →",
    },
    en: {
      eyebrow: "03 / SELECTED WORK",
      titleLead: "Selected",
      titleAccent: "work.",
      chips: ["VelocePay Ledger", "KargoTrack 3D", "CarePulse Portal", "SyncForge Studio"],
      ctaLabel: "Inspect all case studies →",
    },
  },
  process: {
    vi: {
      eyebrow: "04 / QUY TRÌNH",
      titleLead: "Cách tôi",
      titleAccent: "làm việc.",
      body: "Phân tích kiến trúc, dựng prototype sớm, code type-safe end-to-end, test tự động và đo lường thực tế.",
      ctaLabel: "Xem 4 bước triển khai →",
    },
    en: {
      eyebrow: "04 / PROCESS",
      titleLead: "How I",
      titleAccent: "build.",
      body: "Design the schema & API first, prototype early, ship type-safe fullstack code, and observe in production.",
      ctaLabel: "View 4-step workflow →",
    },
  },
  kit: {
    vi: {
      eyebrow: "05 / TECH STACK",
      titleLead: "Bộ công cụ",
      titleAccent: "chính.",
      chips: ["Next.js / TS", "NestJS / Go", "PostgreSQL", "Docker / AWS"],
      ctaLabel: "Xem ma trận công nghệ →",
    },
    en: {
      eyebrow: "05 / TOOL KIT",
      titleLead: "My core",
      titleAccent: "stack.",
      chips: ["Next.js / TS", "NestJS / Go", "PostgreSQL", "Docker / AWS"],
      ctaLabel: "Open full tech matrix →",
    },
  },
  archive: {
    vi: {
      eyebrow: "06 / KHO THỬ NGHIỆM",
      titleLead: "Open source",
      titleAccent: "& Lab.",
      body: "Các gói npm, công cụ CLI bằng Go và thử nghiệm WebGL/Three.js được phát triển song song.",
      ctaLabel: "Khám phá kho lưu trữ →",
    },
    en: {
      eyebrow: "06 / ARCHIVE",
      titleLead: "Side quests",
      titleAccent: "& OSS.",
      body: "CLI tools, tiny Edge packages, and WebGL experiments built outside client production work.",
      ctaLabel: "Browse open-source archive →",
    },
  },
  hello: {
    vi: {
      eyebrow: "07 / LIÊN HỆ",
      titleLead: "Cùng tạo",
      titleAccent: "sản phẩm?",
      body: "Nhận cơ hội Fullstack Developer, tư vấn kiến trúc hoặc hợp tác dự án mới.",
      ctaLabel: "Mở form liên hệ ↗",
      mail: PROFILE.email,
    },
    en: {
      eyebrow: "07 / SAY HELLO",
      titleLead: "Got a",
      titleAccent: "project?",
      body: "Available for Fullstack roles, architecture consulting, or ambitious web builds.",
      ctaLabel: "Open contact form ↗",
      mail: PROFILE.email,
    },
  },
};

export const UI_COPY = {
  nav: {
    about: { vi: "Giới thiệu", en: "About" },
    do: { vi: "Chuyên môn", en: "Services" },
    work: { vi: "Dự án", en: "Work" },
    process: { vi: "Quy trình", en: "Process" },
    stack: { vi: "Công nghệ", en: "Stack" },
    archive: { vi: "Archive", en: "Archive" },
    contact: { vi: "Liên hệ", en: "Contact" },
    manifest: { vi: "menu (7)", en: "menu (7)" },
    talk: { vi: "Trao đổi ↗", en: "Let’s Talk ↗" },
  },
  drawer: {
    close: { vi: "Đóng", en: "Close" },
    hoistContainer: { vi: "Mở container 3D", en: "Hoist 3D box" },
    copyEmail: { vi: "Sao chép email", en: "Copy email" },
    copied: { vi: "Đã sao chép!", en: "Copied!" },
    allFilter: { vi: "Tất cả", en: "All" },
    liveDemo: { vi: "Live Demo ↗", en: "Live Demo ↗" },
    sourceCode: { vi: "Mã nguồn", en: "Source Code" },
    experienceTitle: { vi: "Kinh nghiệm làm việc", en: "Work Experience" },
    educationTitle: { vi: "Học vấn", en: "Education" },
    deliverablesLabel: { vi: "Đầu ra chính", en: "Key Deliverables" },
    form: {
      heading: { vi: "Gửi tin nhắn trực tiếp", en: "Send a direct note" },
      nameLabel: { vi: "Tên của bạn", en: "Your name" },
      namePlaceholder: { vi: "Nguyễn Văn A", en: "Alex Tran" },
      emailLabel: { vi: "Email liên hệ", en: "Email address" },
      emailPlaceholder: { vi: "you@company.com", en: "you@company.com" },
      topicLabel: { vi: "Nhu cầu", en: "Topic" },
      topics: {
        vi: ["Tuyển dụng Full-time", "Dự án Freelance", "Tư vấn Kỹ thuật", "Kết nối / Chào hỏi"],
        en: ["Full-time Role", "Freelance Project", "Tech Consulting", "Just Saying Hi"],
      },
      messageLabel: { vi: "Nội dung", en: "Message" },
      messagePlaceholder: {
        vi: "Chia sẻ ngắn gọn về sản phẩm, vị trí hoặc vấn đề bạn đang muốn giải quyết...",
        en: "Tell me briefly about your product, role, or timeline...",
      },
      submit: { vi: "Gửi cho Ngô Duy →", en: "Send to Ngô Duy →" },
      sending: { vi: "Đang gửi...", en: "Sending..." },
      successTitle: { vi: "Đã nhận tin nhắn!", en: "Message received!" },
      successBody: {
        vi: "Cảm ơn bạn đã liên hệ. Ngô Duy sẽ phản hồi qua email trong vòng 24 giờ.",
        en: "Thanks for reaching out. Ngô Duy will reply via email within 24 hours.",
      },
      sendAnother: { vi: "Gửi tin nhắn khác", en: "Send another note" },
    },
  },
  tabs: [
    { id: "about" as ContainerId, num: "01", label: { vi: "Giới thiệu", en: "About" } },
    { id: "do" as ContainerId, num: "02", label: { vi: "Chuyên môn", en: "What I Do" } },
    { id: "work" as ContainerId, num: "03", label: { vi: "Dự án", en: "Work" } },
    { id: "process" as ContainerId, num: "04", label: { vi: "Quy trình", en: "Process" } },
    { id: "kit" as ContainerId, num: "05", label: { vi: "Tech Stack", en: "Stack" } },
    { id: "archive" as ContainerId, num: "06", label: { vi: "Archive", en: "Archive" } },
    { id: "hello" as ContainerId, num: "07", label: { vi: "Liên hệ", en: "Contact" } },
  ],
};

export type SkillCategory = "frontend" | "backend" | "other";

export interface SkillDefinition {
  key: string;
  name: string;
  category: SkillCategory;
  src: string;
  cls?: string;
}

export interface SkillCategoryItem {
  id: SkillCategory;
  panelId: string;
  index: string;
  title: string;
  countLabel: string;
  description: string;
  tags: string[];
}

export interface ExperienceItem {
  step: number;
  period: string;
  role: string;
  company: string;
  description: string;
  stack: string[];
}

export interface NavLinkItem {
  href: string;
  label: string;
}

export const NAV_LINKS: NavLinkItem[] = [
  { href: "#about", label: "About" },
  { href: "#highlights", label: "Highlights" },
  { href: "#skills", label: "Skills" },
  { href: "#experience", label: "Experience" },
  { href: "#workflow", label: "Workflow" },
  { href: "#case-studies", label: "Case Studies" },
];

export const SKILLS: SkillDefinition[] = [
  {
    key: "html5",
    name: "HTML5",
    category: "frontend",
    src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg",
  },
  {
    key: "css3",
    name: "CSS3",
    category: "frontend",
    src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg",
  },
  {
    key: "js",
    name: "JavaScript",
    category: "frontend",
    src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg",
  },
  {
    key: "react",
    name: "React",
    category: "frontend",
    src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg",
  },
  {
    key: "nextjs",
    name: "Next.js",
    category: "frontend",
    src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nextjs/nextjs-original.svg",
    cls: "skill-icon--invert",
  },
  {
    key: "wordpress",
    name: "WordPress",
    category: "backend",
    src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/wordpress/wordpress-plain.svg",
    cls: "skill-icon--bright",
  },
  {
    key: "php",
    name: "PHP",
    category: "backend",
    src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/php/php-original.svg",
  },
  {
    key: "mysql",
    name: "MySQL",
    category: "backend",
    src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg",
    cls: "skill-icon--lift",
  },
  {
    key: "gsap",
    name: "GSAP",
    category: "frontend",
    src: "https://cdn.simpleicons.org/greensock",
  },
  {
    key: "threejs",
    name: "Three.js",
    category: "frontend",
    src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/threejs/threejs-original.svg",
    cls: "skill-icon--invert",
  },
  {
    key: "figma",
    name: "Figma",
    category: "other",
    src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg",
  },
  {
    key: "nodejs",
    name: "Node.js",
    category: "backend",
    src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg",
  },
  {
    key: "graphql",
    name: "GraphQL",
    category: "backend",
    src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/graphql/graphql-plain.svg",
  },
  {
    key: "digitalocean",
    name: "DigitalOcean",
    category: "other",
    src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/digitalocean/digitalocean-original.svg",
  },
  {
    key: "nginx",
    name: "Nginx",
    category: "other",
    src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nginx/nginx-original.svg",
  },
  {
    key: "vercel",
    name: "Vercel",
    category: "other",
    src: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vercel/vercel-original.svg",
    cls: "skill-icon--invert",
  },
];

export const SKILL_CATEGORIES: SkillCategoryItem[] = [
  {
    id: "frontend",
    panelId: "skillsPanelFrontend",
    index: "01",
    title: "Frontend",
    countLabel: "7 Skills",
    description:
      "Semantic HTML5 structure and modular CSS layouts utilizing Flexbox & Grid for highly responsive, reusable components. Advanced ES6+ JavaScript, React & Next.js paired with GSAP scroll animations and Three.js WebGL rendering.",
    tags: [
      "HTML5",
      "CSS3",
      "JavaScript",
      "React",
      "Next.js",
      "GSAP",
      "Three.js",
    ],
  },
  {
    id: "backend",
    panelId: "skillsPanelBackend",
    index: "02",
    title: "Backend",
    countLabel: "5 Skills",
    description:
      "Server-side engineering utilizing PHP and Node.js. Building custom WordPress architectures from scratch, handling MySQL database connectivity and relational data, plus RESTful & GraphQL APIs for headless CMS setups.",
    tags: ["WordPress", "PHP", "Node.js", "MySQL", "GraphQL"],
  },
  {
    id: "other",
    panelId: "skillsPanelOther",
    index: "03",
    title: "Other",
    countLabel: "4 Skills",
    description:
      "UI/UX prototyping and design handoff in Figma paired with cloud infrastructure hosting on DigitalOcean VPS (Nginx configuration) and Vercel serverless deployments.",
    tags: ["Figma", "DigitalOcean", "Nginx", "Vercel"],
  },
];

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    step: 0,
    period: "Jan 2026 — Present · Bengaluru",
    role: "Web Developer",
    company: "Honeycomb — Design & Digital Agency",
    description:
      "Developing custom WordPress themes using a component-based architecture with reusable ACF-driven modules and standardized workflows. Building Custom Post Types, Taxonomies, and dynamic WP_Query templates from Figma designs for responsive, SEO-friendly websites.",
    stack: ["WordPress", "ACF Modules", "PHP", "WP_Query", "Figma"],
  },
  {
    step: 1,
    period: "Mar 2024 — Dec 2025 · Bengaluru",
    role: "Web Developer",
    company: "Supercode Design",
    description:
      "Developed and maintained custom WordPress themes for B2B websites using ACF. Built headless CMS applications connecting WordPress with Next.js and React frontends via REST APIs, and crafted interactive web animations using GSAP and Three.js.",
    stack: [
      "Next.js",
      "React",
      "Headless WP",
      "REST API",
      "GSAP",
      "Three.js",
    ],
  },
  {
    step: 2,
    period: "Nov 2023 — Feb 2024 · Madurai",
    role: "Web Designer Intern",
    company: "Belef Technologies",
    description:
      "Designed responsive website layouts and interactive prototypes in Figma while collaborating across the end-to-end web design and frontend development workflow.",
    stack: ["Figma", "Prototyping", "UI Design", "HTML & CSS"],
  },
];

export const RESUME_URL = "/assets/resume-robert-singh.pdf";

export const CONTACT_EMAIL = "robertsingh.dev@gmail.com";
export const WEB3FORMS_ACCESS_KEY = "3e63ed47-1ae0-4b92-896d-11829174f4a6";

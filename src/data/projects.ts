export interface Project {
  id: string;
  number: string;
  title: string;
  category: string;
  year: string;
  location: string;
  description: string;
  contribution: string;
  technologies: string[];
  liveUrl: string | null;
  repoUrl: string | null;
  image: string | null;
  status: "ACTIVE" | "VENTURE" | "IN_DEVELOPMENT";
  statusNote?: string;
  services?: string[];
}

export const projectsData: Project[] = [
  {
    id: "genesis-diagnostic",
    number: "01",
    title: "Genesis Diagnostic",
    category: "Commercial Medical Diagnostic Platform",
    year: "2026",
    location: "Hafeezpet, Hyderabad",
    description:
      "A comprehensive digital presence and patient information platform for a premier medical diagnostic laboratory based in Hafeezpet, Hyderabad. Engineered with a responsive architecture focusing on diagnostic test catalogs, advanced genetic testing portfolios, mobile-first patient orientation, and direct consultation inquiries.",
    contribution:
      "End-to-end design and frontend development, test categorization architecture, responsive layouts, search engine optimization, and production deployment.",
    technologies: [
      "React 19",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Lucide Icons",
      "SEO Architecture",
    ],
    liveUrl: "https://genesisdiagnostic.in/",
    repoUrl: "https://github.com/richards1928/genesisdiagnostics",
    image: "/projects/genesis-diagnostic.jpg",
    status: "ACTIVE",
  },
  {
    id: "magnus-furniture",
    number: "02",
    title: "Magnus Office Furniture",
    category: "Commercial Workspace Catalog & 3D Interactive Platform",
    year: "2026",
    location: "Hyderabad, India",
    description:
      "Commercial web platform for high-end corporate furniture manufacturing in Hyderabad. Integrates product showcase galleries, ergonomic workstation catalogs, and interactive 3D spatial design capabilities using modern WebGL rendering.",
    contribution:
      "Architecture and full frontend engineering, product catalog state management, responsive UI, and 3D viewport integration.",
    technologies: [
      "React 19",
      "Three.js",
      "React Three Fiber",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Framer Motion",
    ],
    liveUrl: "https://magnusofficefurniture.com/",
    repoUrl: "https://github.com/richards1928/magnusfurniture",
    image: "/projects/magnus-furniture.jpg",
    status: "ACTIVE",
  },
  {
    id: "spoorthis-duckling",
    number: "03",
    title: "Spoorthi's The Duckling",
    category: "Educational Institution Web Platform",
    year: "2026",
    location: "Papi Reddy Nagar, Hyderabad",
    description:
      "Official institutional platform and digital presence for Spoorthi's The Duckling, a premier values-driven school in Papi Reddy Nagar, Hyderabad, nurturing children from Nursery through 7th Grade. Features structured academic curriculum pathways, interactive admissions inquiry workflows, campus facilities showcases, and dedicated parental communications.",
    contribution:
      "End-to-end design and frontend development, academic curriculum architecture, admissions workflows, responsive layout engineering, and local search engine optimization.",
    technologies: [
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Next.js Architecture",
      "Web A11y",
      "SEO Architecture",
    ],
    liveUrl: "https://spoorthisduckling.in/",
    repoUrl: null,
    image: "/projects/spoorthi-preview.png",
    status: "ACTIVE",
  },
  {
    id: "kadak-code",
    number: "04",
    title: "KADAK CODE",
    category: "Web Development Venture & Studio",
    year: "2026",
    location: "Hyderabad, India",
    description:
      "KADAK CODE is a web development venture focused on building modern websites and digital experiences for businesses across industries. From business websites and landing pages to e-commerce and custom web applications, we help turn business ideas into effective digital experiences.",
    contribution:
      "Co-founder & Lead Engineer: Directing client solutions, technical architecture, responsive UI design, and production delivery.",
    technologies: [
      "Next.js & React",
      "TypeScript",
      "Tailwind CSS",
      "E-Commerce Architecture",
      "Custom Web Apps",
      "Performance & SEO",
    ],
    services: [
      "Business Websites",
      "Portfolio Websites",
      "High-Conversion Landing Pages",
      "E-Commerce Websites",
      "Custom Web Applications",
      "Industry-Specific Web Solutions",
    ],
    liveUrl: "https://www.instagram.com/kadak.code?utm_source=qr",
    repoUrl: null,
    image: null,
    status: "VENTURE",
    statusNote: "Web Development Venture & Studio",
  },
];


import type { StaticImageData } from "next/image";
import genesisCover from "../../public/work/genesis/cover.webp";
import magnusCover from "../../public/work/magnus/cover.webp";
import spoorthisCover from "../../public/work/spoorthis/cover.webp";
import kadakCover from "../../public/work/kadak/cover.jpg";

export interface ProjectGalleryShot {
  src: StaticImageData;
  alt: string;
  caption: string;
}

export interface Project {
  slug: string;
  id: string;
  number: string;
  title: string;
  shortLabel: string;
  category: string;
  year: string;
  location: string;
  /** Concise one-line outcome shown on the Selected Works card (<= ~18 words). */
  outcome: string;
  /** Concise 3-4 technology chips shown on the Selected Works card. */
  cardTech: string[];
  /** Full editorial copy preserved for /work/[slug] case-study pages. */
  businessDescription: string;
  platformDeveloped: string;
  contribution: string;
  /** Full technology list displayed on the case-study page. */
  technologies: string[];
  capabilities?: string[];
  liveUrl: string;
  ctaLabel: string;
  repoUrl: string | null;
  status: "ACTIVE" | "VENTURE";
  coverImage: StaticImageData | null;
  coverAlt: string;
  /** Object-position utility to keep logos & hero copy unclipped inside 16:10 frames. */
  coverPosition: string;
  /** Optional object-fit mode ("contain" preserves full brand sheets without cropping). */
  coverFit?: "cover" | "contain";
  /** Optional seamless background fill matching the asset edge color when coverFit="contain". */
  coverBg?: string;
  gallery: ProjectGalleryShot[];
}

export const projectsData: Project[] = [
  {
    slug: "genesis",
    id: "genesis-diagnostic",
    number: "01",
    title: "Genesis Diagnostic",
    shortLabel: "Genesis",
    category: "Medical Diagnostics",
    year: "2026",
    location: "Hafeezpet, Hyderabad",
    outcome:
      "Patient-first diagnostic portal and searchable lab directory engineered for sub-second mobile access.",
    cardTech: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase"],
    businessDescription:
      "A clinical pathology laboratory business based in Hafeezpet, Hyderabad, providing diagnostic testing, advanced genetic screenings, preventive health packages, and comprehensive medical investigations for patients and healthcare providers.",
    platformDeveloped:
      "Engineered a dedicated patient-facing digital diagnostic platform and searchable laboratory directory. The platform enables patients to explore diagnostic test profiles, review advanced genetic testing portfolios, understand preparation protocols, and seamlessly arrange home sample collections or in-clinic appointments with sub-second page performance.",
    contribution:
      "Architected the complete responsive web application, designed the patient navigation hierarchy and test categorization architecture, implemented type-safe test directory search, integrated direct consultation workflows, and optimized initial load speeds and SEO for low-bandwidth mobile networks.",
    technologies: [
      "Next.js (App Router)",
      "React 19",
      "TypeScript",
      "Tailwind CSS",
      "Supabase",
      "Accessible DOM",
      "SEO Architecture",
    ],
    liveUrl: "https://genesisdiagnostic.in",
    ctaLabel: "Visit site",
    repoUrl: "https://github.com/richards1928/genesisdiagnostics",
    status: "ACTIVE",
    coverImage: genesisCover,
    coverAlt:
      "Genesis Diagnostics & Imaging Centre website showing diagnostic and genetic services hero with laboratory specialist",
    coverPosition: "object-[14%_center]",
    gallery: [],
  },
  {
    slug: "magnus",
    id: "magnus-furniture",
    number: "02",
    title: "Magnus Office Furniture",
    shortLabel: "Magnus",
    category: "Commercial Furniture",
    year: "2026",
    location: "Hyderabad, India",
    outcome:
      "Interactive commercial furniture catalogue with 3D WebGL workspace previews for corporate interiors.",
    cardTech: ["React 19", "Three.js", "WebGL", "Tailwind CSS"],
    businessDescription:
      "A commercial office furniture manufacturer in Hyderabad delivering ergonomic seating systems, collaborative modular desking, executive suites, acoustic meeting pods, and turnkey corporate interior fit-outs.",
    platformDeveloped:
      "Engineered an interactive digital catalogue and spatial 3D workspace presentation. The platform showcases modular furniture collections and ergonomic workstation galleries with fluid category transitions and an interactive 3D WebGL room visualizer that allows corporate clients and architects to inspect furniture pieces and spatial arrangements from any perspective.",
    contribution:
      "Built the complete front-end architecture and product catalog state management, integrated Three.js and HTML5 Canvas viewports for interactive 3D model inspection, configured realistic studio lighting in WebGL, designed responsive specification matrices, and established direct commercial inquiry funnels.",
    technologies: [
      "React 19",
      "Three.js",
      "React Three Fiber",
      "WebGL",
      "TypeScript",
      "Tailwind CSS",
      "Canvas API",
      "Framer Motion",
    ],
    liveUrl: "https://magnusofficefurniture.com",
    ctaLabel: "Visit site",
    repoUrl: "https://github.com/richards1928/magnusfurniture",
    status: "ACTIVE",
    coverImage: magnusCover,
    coverAlt:
      "Magnus Office Furniture website hero showcasing modern executive desk and workspace interior",
    coverPosition: "object-[10%_center]",
    gallery: [],
  },
  {
    slug: "spoorthis",
    id: "spoorthis-duckling",
    number: "03",
    title: "Spoorthi's The Duckling",
    shortLabel: "Spoorthi's",
    category: "Education",
    year: "2026",
    location: "Papi Reddy Nagar, Hyderabad",
    outcome:
      "Institutional school web platform with structured curriculum pathways, admissions workflows, and parent communications.",
    cardTech: ["Next.js", "TypeScript", "Tailwind CSS", "SEO"],
    businessDescription:
      "A progressive values-driven educational institution in Papi Reddy Nagar, Hyderabad, nurturing children from Nursery through 7th Grade through foundational learning curricula, ethical and social development, sensory exploration, and activity-based learning.",
    platformDeveloped:
      "Developed the official institutional website and digital parent communication portal. The platform presents structured academic curriculum pathways, campus facilities showcases, admission schedules, interactive enrollment inquiry workflows, and dedicated announcements for prospective and current families.",
    contribution:
      "Executed the end-to-end visual design and front-end engineering, implemented accessible responsive layouts with zero cumulative layout shift (CLS), built interactive admissions inquiry forms, and structured semantic local SEO to enhance educational discovery.",
    technologies: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Framer Motion",
      "Semantic HTML5",
      "Web A11y",
      "SEO Architecture",
    ],
    liveUrl: "https://spoorthisduckling.in",
    ctaLabel: "Visit site",
    repoUrl: null,
    status: "ACTIVE",
    coverImage: spoorthisCover,
    coverAlt:
      "Spoorthi's The Duckling school website hero showcasing sunlit campus playground and admissions call-to-action",
    coverPosition: "object-[18%_center]",
    gallery: [],
  },
  {
    slug: "kadak",
    id: "kadak-code",
    number: "04",
    title: "KADAK CODE",
    shortLabel: "KADAK CODE",
    category: "Digital Development Studio",
    year: "2026",
    location: "Hyderabad, India",
    outcome:
      "Co-founded web development studio crafting custom business sites, storefronts, and full-stack software.",
    cardTech: ["Next.js", "TypeScript", "PostgreSQL", "REST APIs"],
    businessDescription:
      "A freelance web development venture founded by two friends in Hyderabad. KADAK CODE is dedicated to building durable modern websites and bespoke digital solutions for businesses, startups, and founders across diverse commercial industries.",
    platformDeveloped:
      "Operates as a flexible digital engineering studio delivering end-to-end commercial solutions across core service disciplines: modern business websites, bespoke portfolio platforms, high-conversion landing pages, e-commerce storefronts, custom web applications, and full-stack software architecture.",
    contribution:
      "Co-founder and lead full-stack engineer. Overseeing client technical scoping, system architecture, database schema design, bespoke typographic design direction, reusable component library development, and cloud deployment pipelines.",
    capabilities: [
      "Business Websites",
      "Portfolio Websites",
      "High-Conversion Landing Pages",
      "E-Commerce Platforms",
      "Custom Web Applications",
      "Full-Stack Development",
    ],
    technologies: [
      "Full-Stack Architecture",
      "Next.js & React",
      "TypeScript",
      "PostgreSQL",
      "Tailwind CSS",
      "RESTful APIs",
      "Performance & SEO",
    ],
    liveUrl: "https://www.instagram.com/kadak.code?utm_source=qr",
    ctaLabel: "Visit Instagram",
    repoUrl: null,
    status: "VENTURE",
    coverImage: kadakCover,
    coverAlt: "KADAK CODE — Websites with a kick brand identity and logo mark",
    coverPosition: "object-center",
    coverFit: "contain",
    coverBg: "#FDF7E7",
    gallery: [],
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projectsData.find((p) => p.slug === slug);
}

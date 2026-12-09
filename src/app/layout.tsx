import type { Metadata, Viewport } from "next";
import {
  Alex_Brush,
  Cormorant_Garamond,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { SitePreferencesProvider } from "@/context/SitePreferencesContext";
import CommandPalette from "@/components/CommandPalette";
import { SITE_CONFIG } from "@/config/siteConfig";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

const alexBrush = Alex_Brush({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-alex-brush",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F0E8" },
    { media: "(prefers-color-scheme: dark)", color: "#181114" },
  ],
  width: "device-width",
  initialScale: 1,
};

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://richardsdakarapu.vercel.app"
).replace(/\/$/, "");

const socialTitle = "Richards Dakarapu — Full-Stack Developer";
const socialDescription =
  "Portfolio of Richards Dakarapu, a Full-Stack Developer in Hyderabad building modern web applications, custom business platforms, and interactive 3D experiences.";
const socialImageAlt =
  "Richards Dakarapu — Full-Stack Developer portfolio preview";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: socialTitle,
    template: "%s | Richards Dakarapu",
  },
  description: socialDescription,
  keywords: [
    "Richards Dakarapu",
    "Full-Stack Developer",
    "Creative Engineer",
    "Creative Developer",
    "Hyderabad",
    "Next.js",
    "TypeScript",
    "Three.js",
    "PostgreSQL",
    "Tailwind CSS",
  ],
  authors: [{ name: "Richards Dakarapu", url: siteUrl }],
  creator: "Richards Dakarapu",
  publisher: "Richards Dakarapu",
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: siteUrl,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/icon.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Richards Dakarapu",
    title: socialTitle,
    description: socialDescription,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: socialImageAlt,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: socialTitle,
    description: socialDescription,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: socialImageAlt,
      },
    ],
  },
};

// Runs synchronously before first paint so Night Shift (19:00–06:00 Asia/Kolkata) or saved user choice never flashes
const THEME_INIT_SCRIPT = `(function(){try{var p=localStorage.getItem('theme:preference');var d=false;if(p==='dark'){d=true;}else if(p==='light'){d=false;}else{var h=parseInt(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kolkata',hour:'numeric',hour12:false}).format(new Date()),10);d=!isNaN(h)&&(h>=19||h<6);}var r=document.documentElement;if(d){r.classList.add('dark');r.style.colorScheme='dark';}else{r.classList.remove('dark');r.style.colorScheme='light';}}catch(e){}})();`;

const PERSON_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE_CONFIG.name,
  jobTitle: SITE_CONFIG.role,
  url: siteUrl,
  email: `mailto:${SITE_CONFIG.email}`,
  telephone: SITE_CONFIG.phone,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Hyderabad",
    addressRegion: "Telangana",
    addressCountry: "IN",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "CMR Engineering College, Hyderabad",
  },
  worksFor: {
    "@type": "Organization",
    name: "KADAK CODE",
  },
  knowsAbout: [
    "Next.js",
    "React",
    "TypeScript",
    "PostgreSQL",
    "Three.js",
    "WebGL",
    "GLSL",
    "Full-Stack Web Development",
  ],
  sameAs: [SITE_CONFIG.githubUrl, SITE_CONFIG.linkedinUrl],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorantGaramond.variable} ${plusJakartaSans.variable} ${jetBrainsMono.variable} ${alexBrush.variable} scroll-smooth bg-[var(--surface-canvas)]`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_JSON_LD) }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="font-sans bg-[var(--surface-canvas)] text-[var(--ink-primary)] antialiased selection:bg-[var(--selection-bg)] selection:text-[var(--ink-primary)] min-h-screen relative overflow-x-clip"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-5 focus:py-3 focus:rounded-full focus:bg-[var(--accent-fill)] focus:text-[#FFFCF7] focus:font-mono focus:text-xs focus:uppercase focus:tracking-wider focus:shadow-lg"
        >
          Skip to content
        </a>
        <SitePreferencesProvider>
          {children}
          <CommandPalette />
        </SitePreferencesProvider>
      </body>
    </html>
  );
}

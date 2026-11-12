/* eslint-disable @next/next/no-page-custom-font */
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#F5F0E8",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://richardsdakarapu.com"),
  title: "Richards Dakarapu — Full-Stack Developer & Creative Engineer",
  description:
    "Personal portfolio of Richards Dakarapu, Full-Stack Developer & Creative Engineer based in Hyderabad, India. Building digital experiences with thoughtful design and powerful engineering.",
  keywords: [
    "Richards Dakarapu",
    "Full-Stack Developer",
    "Creative Engineer",
    "Creative Developer",
    "Hyderabad",
    "Next.js",
    "TypeScript",
    "Three.js",
    "Tailwind CSS",
    "Editorial Design",
  ],
  authors: [{ name: "Richards Dakarapu" }],
  creator: "Richards Dakarapu",
  publisher: "Richards Dakarapu",
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/icon.svg",
  },
  openGraph: {
    title: "Richards Dakarapu — Full-Stack Developer & Creative Engineer",
    description:
      "Building digital experiences with thoughtful design and powerful engineering. Based in Hyderabad, India.",
    url: "https://richardsdakarapu.com",
    siteName: "Richards Dakarapu Portfolio",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Richards Dakarapu — Full-Stack Developer & Creative Engineer",
    description:
      "Building digital experiences with thoughtful design and powerful engineering. Based in Hyderabad, India.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Alex+Brush&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        suppressHydrationWarning
        className="bg-[#F5F0E8] text-[#29251F] antialiased selection:bg-[#C8B9A6]/60 selection:text-[#29251F] min-h-screen relative overflow-x-clip"
      >
        {children}
      </body>
    </html>
  );
}

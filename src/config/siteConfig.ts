export const SITE_CONFIG = {
  name: "Richards Dakarapu",
  role: "Full-Stack Developer & Creative Engineer",
  location: "Hyderabad, India",
  timezone: "Asia/Kolkata",
  email: "richardsdakarapu19@gmail.com",
  phone: "+91 6281967780",
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL || "https://richardsdakarapu.vercel.app",
  githubUsername: "richards1928",
  githubUrl: "https://github.com/richards1928",
  linkedinUrl:
    process.env.NEXT_PUBLIC_LINKEDIN_URL ||
    "https://www.linkedin.com/in/richards-dakarapu-59124b3a7",
  vcardPath: "/richards.vcf",
  /** Displayed on the back of the interactive identity badge */
  currentlyBuilding: "Disha & FlowSentinel — AI platforms",
} as const;

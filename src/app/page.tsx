import Navigation from "@/components/Navigation";
import ScrollProgressBar from "@/components/ScrollProgressBar";
import Hero from "@/components/Hero";
import PaperGrain from "@/components/PaperGrain";
import InkCursor from "@/components/InkCursor";
import WorkAnchor from "@/components/WorkAnchor";
import AboutSection from "@/components/AboutSection";
import ExpertiseSection from "@/components/ExpertiseSection";
import PhilosophySection from "@/components/PhilosophySection";
import EducationSection from "@/components/EducationSection";
import ContactAnchor from "@/components/ContactAnchor";
import { PassportProvider } from "@/context/PassportContext";
import { getGitHubContributions } from "@/lib/githubContributions";

export default async function Home() {
  const githubGraph = await getGitHubContributions();

  return (
    <PassportProvider>
      <div className="relative min-h-screen bg-[var(--surface-canvas)] text-[var(--ink-primary)]">
        {/* Fixed Subtle Cotton Paper-Grain Texture (3.6% SVG Noise) */}
        <PaperGrain />

        {/* Desktop Burgundy Ink Cursor + Serif Heading Ink Trail */}
        <InkCursor />

        {/* Right-Edge 3px Burgundy Scroll Progress Indicator */}
        <ScrollProgressBar />

        {/* Minimal Modern Navigation */}
        <Navigation />

        {/* Main Editorial Flow */}
        <main id="main-content" tabIndex={-1} className="relative z-10 outline-none">
          <Hero githubGraph={githubGraph} />
          <AboutSection />
          <WorkAnchor />
          <PhilosophySection />
          <ExpertiseSection />
          <EducationSection />
          <ContactAnchor />
        </main>
      </div>
    </PassportProvider>
  );
}

"use client";

import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import InteractiveCanvas from "@/components/InteractiveCanvas";
import WorkAnchor from "@/components/WorkAnchor";
import AboutSection from "@/components/AboutSection";
import ExpertiseSection from "@/components/ExpertiseSection";
import PhilosophySection from "@/components/PhilosophySection";
import EducationSection from "@/components/EducationSection";
import ContactAnchor from "@/components/ContactAnchor";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-[#F5F0E8] text-[#29251F]">
      {/* Restrained Warm Ambient Background Canvas */}
      <InteractiveCanvas />

      {/* Minimal Modern Navigation */}
      <Navigation />

      {/* Main Editorial Flow */}
      <main className="relative z-10">
        <Hero />
        <AboutSection />
        <WorkAnchor />
        <PhilosophySection />
        <ExpertiseSection />
        <EducationSection />
        <ContactAnchor />
      </main>
    </div>
  );
}

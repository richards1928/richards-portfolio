import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { projectsData, getProjectBySlug } from "@/data/projects";
import ProjectMediaFrame from "@/components/ProjectMediaFrame";

export function generateStaticParams() {
  return projectsData.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project Not Found",
    };
  }

  return {
    title: `${project.title} — Case Study`,
    description: project.outcome,
    alternates: {
      canonical: `/work/${project.slug}`,
    },
    openGraph: {
      title: `${project.title} — Case Study | Richards Dakarapu`,
      description: project.outcome,
      url: `/work/${project.slug}`,
      siteName: "Richards Dakarapu",
      locale: "en_US",
      type: "article",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: `${project.title} — Case Study | Richards Dakarapu`,
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} — Case Study | Richards Dakarapu`,
      description: project.outcome,
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: `${project.title} — Case Study | Richards Dakarapu`,
        },
      ],
    },
  };
}

export default async function WorkCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const currentIndex = projectsData.findIndex((p) => p.slug === project.slug);
  const prevProject =
    currentIndex > 0 ? projectsData[currentIndex - 1] : projectsData[projectsData.length - 1];
  const nextProject =
    currentIndex < projectsData.length - 1 ? projectsData[currentIndex + 1] : projectsData[0];

  return (
    <div className="min-h-screen bg-[var(--surface-canvas)] text-[var(--ink-primary)]">
      {/* Top Case-Study Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[var(--surface-canvas)]/92 backdrop-blur-md border-b border-[var(--border-subtle)]">
        <nav
          aria-label="Case study navigation"
          className="max-w-5xl mx-auto px-4 min-[390px]:px-6 sm:px-8 h-20 flex items-center justify-between gap-4"
        >
          <Link
            href="/#work"
            className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--ink-primary)] hover:text-[var(--accent-primary)] transition-colors min-h-[44px]"
          >
            <span className="group-hover:-translate-x-0.5 transition-transform">←</span>
            <span>Back to Selected Works</span>
          </Link>

          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-2 font-serif text-lg text-[var(--ink-primary)] hover:text-[var(--accent-primary)] transition-colors"
          >
            <span className="w-2 h-2 rounded-full bg-[var(--accent-fill)]" />
            <span>Richards Dakarapu</span>
          </Link>

          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] text-xs font-sans font-medium uppercase tracking-wider hover:bg-[var(--accent-fill)] hover:text-[#FFFCF7] transition-colors min-h-[40px]"
          >
            <span>{project.ctaLabel}</span>
            <span>↗</span>
          </a>
        </nav>
      </header>

      <main id="main-content" tabIndex={-1} className="max-w-5xl mx-auto px-4 min-[390px]:px-6 sm:px-8 py-12 sm:py-16 space-y-12 sm:space-y-16 outline-none">
        {/* Case Study Header */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)] text-xs font-mono uppercase tracking-wider text-[var(--ink-secondary)]">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-lg text-[var(--accent-primary)] font-semibold leading-none tabular-nums">
                {project.number}
              </span>
              <span className="text-[var(--ink-secondary)]" aria-hidden="true">/</span>
              <span className="text-[var(--ink-primary)] font-semibold">{project.category}</span>
            </div>
            <div className="flex items-center gap-3">
              <span>{project.location}</span>
              <span className="text-[var(--ink-secondary)]" aria-hidden="true">·</span>
              <span className="text-[var(--accent-primary)] font-semibold tabular-nums">{project.year}</span>
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl text-[var(--ink-primary)] font-normal leading-[1.06] tracking-tight">
              {project.title}
            </h1>
            <p className="font-sans text-lg sm:text-xl text-[var(--ink-secondary)] leading-relaxed max-w-3xl">
              {project.outcome}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] text-xs font-sans font-medium uppercase tracking-wider hover:bg-[var(--accent-fill)] hover:text-[#FFFCF7] transition-colors min-h-[44px]"
            >
              <span>{project.ctaLabel}</span>
              <span>↗</span>
            </a>

            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[var(--ink-primary)]/30 bg-[var(--surface-card)] text-[var(--ink-primary)] text-xs font-sans font-medium uppercase tracking-wider hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors min-h-[44px]"
              >
                <span>View Repository</span>
                <span>↗</span>
              </a>
            )}
          </div>
        </section>

        {/* Hero 16:10 Media Frame */}
        <section aria-label={`${project.title} visual showcase`}>
          <ProjectMediaFrame
            project={project}
            priority
            sizes="(max-width: 1024px) calc(100vw - 48px), 960px"
          />
        </section>

        {/* Full Case-Study Editorial Narrative (Preserves all existing detailed copy) */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-10">
          <div className="md:col-span-8 space-y-8">
            <div className="rounded-3xl p-6 sm:p-8 bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-sm space-y-3">
              <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
                About the Business
              </p>
              <p className="font-sans text-base text-[var(--ink-primary)] leading-relaxed">
                {project.businessDescription}
              </p>
            </div>

            <div className="rounded-3xl p-6 sm:p-8 bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-fill)]" />
                <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--ink-primary)] font-semibold">
                  Digital Platform Developed
                </h2>
              </div>
              <p className="font-sans text-base text-[var(--ink-primary)] leading-relaxed">
                {project.platformDeveloped}
              </p>
            </div>

            <div className="rounded-3xl p-6 sm:p-8 bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-sm space-y-3">
              <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--ink-secondary)] font-semibold">
                Development Contribution
              </h2>
              <p className="font-sans text-base text-[var(--ink-primary)] leading-relaxed">
                {project.contribution}
              </p>
            </div>
          </div>

          {/* Sidebar Metadata: Capabilities & Full Tech Stack */}
          <aside className="md:col-span-4 space-y-6">
            <div className="rounded-3xl p-6 bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-sm space-y-4">
              <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
                Technology Stack
              </h2>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1 rounded-full bg-[var(--surface-secondary)]/85 border border-[var(--border-subtle)] text-xs font-mono text-[var(--ink-primary)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {project.capabilities && project.capabilities.length > 0 && (
              <div className="rounded-3xl p-6 bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-sm space-y-4">
                <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
                  Studio Service Disciplines
                </h2>
                <ul className="space-y-2 text-sm font-sans text-[var(--ink-primary)]">
                  {project.capabilities.map((cap) => (
                    <li key={cap} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-fill)] shrink-0" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </section>

        {/* Additional Screenshots Gallery (renders when shot-2.webp, shot-3.webp etc. exist) */}
        {project.gallery.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--accent-fill)]" />
              <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--ink-primary)] font-semibold">
                Additional Interface Views
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {project.gallery.map((shot, idx) => (
                <figure
                  key={idx}
                  className="rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-tactile-card"
                >
                  <div className="relative aspect-[16/10] w-full bg-[var(--surface-secondary)]">
                    <Image
                      src={shot.src}
                      alt={shot.alt}
                      fill
                      placeholder="blur"
                      sizes="(max-width: 768px) calc(100vw - 48px), 460px"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="px-4 py-3 text-xs font-mono text-[var(--ink-secondary)] border-t border-[var(--border-subtle)]/70">
                    {shot.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Previous / Next Case Study Navigation */}
        <section
          aria-label="Other case studies"
          className="pt-10 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <Link
            href={`/work/${prevProject.slug}`}
            className="group rounded-2xl p-5 bg-[var(--surface-card)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] transition-colors flex flex-col gap-1"
          >
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--ink-secondary)] tabular-nums">
              ← Previous Project ({prevProject.number})
            </span>
            <span className="font-serif text-2xl text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
              {prevProject.title}
            </span>
          </Link>

          <Link
            href={`/work/${nextProject.slug}`}
            className="group rounded-2xl p-5 bg-[var(--surface-card)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] transition-colors flex flex-col sm:items-end gap-1"
          >
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--ink-secondary)] tabular-nums">
              Next Project ({nextProject.number}) →
            </span>
            <span className="font-serif text-2xl text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
              {nextProject.title}
            </span>
          </Link>
        </section>
      </main>
    </div>
  );
}

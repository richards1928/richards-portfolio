"use client";

import { useInView } from "@/hooks/useInView";

export default function EducationSection() {
  const [headerRef, headerInView] = useInView<HTMLDivElement>({ threshold: 0.15 });
  const [cardRef, cardInView] = useInView<HTMLDivElement>({ threshold: 0.15 });

  const academicDisciplines = [
    "Machine Learning & Statistical Modeling",
    "Data Structures & Algorithmic Complexity",
    "Relational Database Management Systems",
    "Discrete Mathematics & Optimization",
    "Computer Organization & Architecture",
    "Object-Oriented Software Engineering",
  ];

  return (
    <section
      id="education"
      aria-label="Education and Academic Credentials"
      className="relative py-28 sm:py-40 px-4 min-[390px]:px-6 sm:px-8 bg-[#EAE2D6] border-y border-[#DDD4C8] scroll-mt-20 z-10 overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto space-y-20 sm:space-y-28">
        {/* Section Header with Scroll Reveal */}
        <div
          ref={headerRef}
          className={`pb-8 border-b border-[#DDD4C8] space-y-6 transition-all duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            headerInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-sans tracking-widest text-[#6E655B] uppercase">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#722F42]" />
              <span className="font-medium text-[#29251F]">05 / ACADEMIC FOUNDATION</span>
            </div>
            <div className="px-3 py-1 rounded-full bg-[#FFFCF7] border border-[#DDD4C8] text-[11px] text-[#29251F]">
              CMR Engineering College &bull; Hyderabad
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-[#29251F] font-normal leading-[1.06] tracking-tight">
                Education &amp; <span className="italic text-[#722F42]">verified</span> credentials.
              </h2>
            </div>
            <div className="lg:col-span-4">
              <p className="font-sans text-base sm:text-lg text-[#6E655B] font-light leading-relaxed">
                Foundational machine learning and computer science training supporting real-world engineering practice.
              </p>
            </div>
          </div>
        </div>

        {/* Credential Certificate Card with Reveal */}
        <div
          ref={cardRef}
          className={`bg-[#FFFCF7] border border-[#DDD4C8] rounded-3xl p-8 sm:p-12 lg:p-14 shadow-[0_20px_50px_rgba(41,37,31,0.04)] space-y-8 transition-all duration-800 ease-[cubic-bezier(0.16,1,0.3,1)] hover:shadow-[0_30px_70px_rgba(41,37,31,0.08)] ${
            cardInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[#DDD4C8]/70 text-xs font-sans text-[#6E655B]">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#EAE2D6] text-[#29251F] font-medium text-[11px] uppercase tracking-wider">
                Formal Undergraduate Degree
              </span>
              <span>&bull;</span>
              <span>2024 &mdash; 2028</span>
            </div>
            <span className="text-[#722F42] font-medium">CMR Engineering College, Hyderabad</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Degree & Institution */}
            <div className="lg:col-span-8 space-y-4">
              <h3 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#29251F] font-normal tracking-tight">
                Bachelor of Technology (B.Tech)
              </h3>
              <p className="font-sans text-lg sm:text-xl text-[#722F42] font-normal">
                Computer Science &amp; Engineering &mdash; Artificial Intelligence &amp; Machine Learning (CSM)
              </p>
              <p className="font-sans text-base sm:text-lg text-[#3D362E] font-normal leading-relaxed max-w-2xl">
                Rigorous four-year engineering program integrating foundational computer science with specialized machine learning architectures, statistical modeling, algorithmic optimization, and large-scale data workflows.
              </p>
            </div>

            {/* CGPA Display */}
            <div className="lg:col-span-4 bg-[#F5F0E8] border border-[#DDD4C8] rounded-2xl p-6 sm:p-8 text-center space-y-2 transition-transform duration-500 hover:scale-[1.02]">
              <span className="text-xs font-sans uppercase tracking-widest text-[#6E655B] font-medium">
                Reported Academic Performance
              </span>
              <div className="font-serif text-5xl sm:text-6xl text-[#29251F] font-normal">
                8.56<span className="text-xl text-[#6E655B] font-sans font-light"> / 10</span>
              </div>
              <p className="text-xs font-sans text-[#722F42] font-medium pt-1">
                Cumulative Grade Point Average (CGPA)
              </p>
              <div className="pt-2 text-[11px] font-sans text-[#6E655B] border-t border-[#DDD4C8]/80">
                Expected Graduation: 2028
              </div>
            </div>
          </div>

          {/* Academic Coursework Tags with Hover Transitions */}
          <div className="pt-6 border-t border-[#DDD4C8]/70 space-y-3">
            <p className="text-xs uppercase tracking-widest text-[#6E655B] font-sans font-medium">
              Core Academic Curricula &amp; Foundations
            </p>
            <div className="flex flex-wrap gap-2.5">
              {academicDisciplines.map((item) => (
                <span
                  key={item}
                  className="px-3.5 py-1.5 rounded-full bg-[#F5F0E8] border border-[#DDD4C8] text-xs font-sans text-[#29251F] transition-colors duration-200 hover:border-[#722F42] hover:bg-[#FFFCF7]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

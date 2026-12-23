import React, { Suspense, lazy, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ArrowUpRight, CheckCircle2, Clock, FlaskConical, ListChecks } from "lucide-react";
import AnimatedHeaderSection from "../components/AnimatedHeaderSection";
import SyllabusKinetic from "../sections/SyllabusKinetic";
import { UNIT_THEMES, useLearning } from "../store/useLearningStore";

const RobotStage = lazy(() => import("../components/RobotStage"));

export default function HomePage() {
  const { data, completed, recent, unitPercent } = useLearning();
  const homeRef = useRef(null);

  const recentTopics = recent
    .map((id) => data.topics.find((t) => t.id === id))
    .filter(Boolean)
    .slice(0, 3);

  const lead = `Five syllabus units, ${data.stats.topics} dedicated interactive lessons,
8 hands-on visual labs, and ${data.stats.questions} graded questions
— engineered so you see AI & ML work, not just read about it.`;

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      // 1. Hero CTAs & live metrics rail staggered entrance
      gsap.from("[data-hero-action]", {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.09,
        delay: 0.25,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.from("[data-hero-stat]", {
        y: 28,
        opacity: 0,
        duration: 0.6,
        stagger: 0.06,
        delay: 0.35,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      // 2. Unit chapter cards & staggered lesson rows (preserves zero Unit 4-5 overlap!)
      const unitArticles = gsap.utils.toArray("[data-unit-chapter]");
      unitArticles.forEach((article) => {
        const leftCol = article.querySelector("[data-unit-left]");
        const rows = article.querySelectorAll("[data-unit-row]");

        if (leftCol) {
          gsap.from(leftCol, {
            y: 44,
            opacity: 0,
            duration: 0.7,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: article,
              start: "top 88%",
              once: true,
              fastScrollEnd: true,
            },
          });
        }

        if (rows.length) {
          gsap.from(rows, {
            y: 20,
            opacity: 0,
            duration: 0.5,
            stagger: 0.04,
            ease: "power2.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: article,
              start: "top 86%",
              once: true,
              fastScrollEnd: true,
            },
          });
        }
      });

      // 3. Bottom Study Ecosystem cards staggered reveal
      gsap.from("[data-eco-card]", {
        y: 36,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-eco-grid]",
          start: "top 90%",
          once: true,
          fastScrollEnd: true,
        },
      });

      requestAnimationFrame(() => ScrollTrigger.refresh());
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => ScrollTrigger.refresh());
      }
    },
    { scope: homeRef }
  );

  return (
    <div ref={homeRef}>
      {/* Editorial 3D Hero */}
      <section className="relative flex flex-col justify-end min-h-[calc(100vh-4rem)] overflow-hidden">
        <figure className="absolute inset-0 z-0 pointer-events-none opacity-90">
          <Suspense fallback={null}>
            <RobotStage />
          </Suspense>
        </figure>
        <div
          data-hero-veil
          aria-hidden="true"
          className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-r from-[#e5e5e0] via-[#e5e5e0]/80 to-transparent lg:via-[#e5e5e0]/55"
        />

        <AnimatedHeaderSection
          subTitle="Interactive Learning Platform · 5 Units · 40 Dedicated Lessons"
          title={
            <>
              Foundations of{" "}
              <span className="font-serif italic font-normal tracking-normal text-[#393632]">
                AI &amp; ML
              </span>
            </>
          }
          text={lead}
          textColor="text-[#0d0d0c]"
          borderColor="border-[#0d0d0c]/25"
          actions={
            <>
              <Link
                data-hero-action
                data-magnetic
                to="/learn"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#0d0d0c] text-[#e5e5e0] text-sm font-medium hover:bg-[#393632] hover:-translate-y-0.5 transition-all"
              >
                Open Curriculum <ArrowRight size={16} />
              </Link>
              <Link
                data-hero-action
                data-magnetic
                to="/experiments"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full border border-[#0d0d0c]/30 bg-[#e5e5e0]/85 text-[#0d0d0c] text-sm font-medium hover:bg-[#0d0d0c] hover:text-[#e5e5e0] hover:-translate-y-0.5 transition-all"
              >
                <FlaskConical size={16} /> Interactive Labs (8)
              </Link>
              <Link
                data-hero-action
                data-magnetic
                to="/quiz"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-[#0d0d0c]/20 bg-white/60 text-[#0d0d0c] text-sm font-medium hover:bg-white hover:-translate-y-0.5 transition-all"
              >
                <ListChecks size={16} /> Master Quiz
              </Link>
            </>
          }
        />

        <div className="relative z-10 px-6 sm:px-10 pb-8">
          <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 pt-5 border-t border-[#0d0d0c]/15 font-mono">
            {[
              { label: "Units", value: data.stats.units },
              { label: "Lessons", value: data.stats.topics },
              { label: "Visual Labs", value: 8 },
              { label: "Questions", value: data.stats.questions },
              { label: "Problems", value: data.stats.problems },
              { label: "Glossary", value: data.stats.glossaryTerms },
            ].map((stat) => (
              <div key={stat.label} data-hero-stat className="flex flex-col">
                <dd className="text-2xl sm:text-3xl font-sans font-semibold tabular-nums">
                  {stat.value}
                </dd>
                <dt className="text-[11px] uppercase tracking-[0.2em] text-[#393632]/75">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Recently Visited Resume Strip */}
      {recentTopics.length > 0 && (
        <section className="px-6 sm:px-10 py-6 border-t border-[#0d0d0c]/12 bg-[#efefe9]">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-[#6f6f5c] mr-2">
              <Clock size={14} /> Continue learning:
            </span>
            {recentTopics.map((t) => (
              <Link
                key={t.id}
                to={`/learn/unit-${t.unit}/${t.slug}`}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#0d0d0c]/15 text-xs font-medium hover:border-[#0d0d0c] transition-colors"
              >
                <span className="font-mono text-[10px] text-[#6f6f5c]">U{t.unit}</span>
                {t.title}
                <ArrowUpRight size={13} />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* GSAP Scroll-Linked Kinetic Strip */}
      <SyllabusKinetic />

      {/* 5 Dedicated Units — Obsidian Editorial Chapters with Sticky Left Info + GSAP Stagger */}
      <section className="bg-[#0d0d0c] text-[#e5e5e0] rounded-t-[2.5rem] pb-20">
        <AnimatedHeaderSection
          subTitle="Structured Syllabus · Real Dedicated Pages"
          title="Five Units"
          text={`Enter any unit for its syllabus map and revision sheet,
or jump straight into any individual lesson page with its embedded interactive lab.`}
          textColor="text-[#e5e5e0]"
          borderColor="border-white/20"
          withScrollTrigger
        />

        <div className="mt-2">
          {data.units.map((unit) => {
            const uTopics = data.topics.filter((t) => t.unit === unit.number);
            const pct = unitPercent(unit.number);
            const theme = UNIT_THEMES[unit.number];
            return (
              <article
                key={unit.id}
                data-unit-chapter
                className="relative px-6 sm:px-10 py-14 sm:py-16 bg-[#0d0d0c] border-t border-white/15"
              >
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                  <div data-unit-left className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
                    <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em]">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: theme.accent }}
                      />
                      <span className="text-[#cfa355]">Unit 0{unit.number}</span>
                      <span className="text-white/45">· {uTopics.length} Lessons</span>
                      {pct > 0 && <span className="text-emerald-400">· {pct}%</span>}
                    </div>

                    <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-white">
                      <Link to={`/learn/${unit.slug}`} className="hover:text-[#cfa355] transition-colors">
                        {unit.title}
                      </Link>
                    </h2>

                    <p className="text-sm sm:text-base leading-relaxed text-white/65">
                      {unit.overview}
                    </p>

                    <Link
                      to={`/learn/${unit.slug}`}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 text-xs font-mono uppercase tracking-wider text-white hover:bg-white hover:text-[#0d0d0c] transition-colors"
                    >
                      Open Unit 0{unit.number} Page <ArrowRight size={14} />
                    </Link>
                  </div>

                  <div className="lg:col-span-7 divide-y divide-white/12 border-t border-b border-white/12">
                    {uTopics.map((topic, tIdx) => {
                      const isDone = completed.includes(topic.id);
                      return (
                        <Link
                          key={topic.id}
                          data-unit-row
                          to={`/learn/${unit.slug}/${topic.slug}`}
                          className="group py-3 px-2 flex items-center justify-between gap-4 hover:bg-white/[0.05] hover:translate-x-1 transition-all duration-200"
                        >
                          <div className="flex items-baseline gap-4 min-w-0">
                            <span className="font-mono text-xs text-white/35 tabular-nums shrink-0">
                              {String(tIdx + 1).padStart(2, "0")}
                            </span>
                            <div className="min-w-0">
                              <span className="block text-base sm:text-lg font-light text-white/90 group-hover:text-[#cfa355] transition-colors truncate">
                                {topic.title}
                              </span>
                              <span className="block text-xs text-white/45 truncate">
                                {topic.summary}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0">
                            {isDone && <CheckCircle2 size={16} className="text-emerald-400" />}
                            <span className="w-7 h-7 rounded-full border border-white/15 flex items-center justify-center text-white/60 group-hover:bg-[#cfa355] group-hover:border-[#cfa355] group-hover:text-[#0d0d0c] transition-all">
                              <ArrowUpRight size={14} />
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Study Ecosystem Cards */}
      <section className="px-6 sm:px-10 py-16 bg-[#e5e5e0] text-[#0d0d0c]">
        <div
          data-eco-grid
          className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {[
            {
              to: "/experiments",
              tag: "8 Visual Labs",
              title: "Interactive Experiments",
              desc: "A* search, Minimax Gaming AI, Bayes rule, Gradient Descent, Regression, Neural Net, K-Means & Q-Learning.",
            },
            {
              to: "/quiz",
              tag: `${data.stats.questions} Questions`,
              title: "Master Quiz Studio",
              desc: "One-question-at-a-time interactive cards with explanations, swipe controls, and mastery pass.",
            },
            {
              to: "/problems",
              tag: `${data.stats.problems} Solutions`,
              title: "Worked Problems",
              desc: "Exam-style numerical problems with clean KaTeX step-by-step derivations.",
            },
            {
              to: "/glossary",
              tag: `${data.stats.glossaryTerms} Terms`,
              title: "Plain-English Glossary",
              desc: "Instant definitions and concrete examples across AI and Machine Learning.",
            },
          ].map((item) => (
            <Link
              key={item.to}
              data-eco-card
              to={item.to}
              className="group p-6 rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] hover:bg-[#0d0d0c] hover:text-[#e5e5e0] hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between font-mono text-xs uppercase tracking-wider opacity-70">
                <span>{item.tag}</span>
                <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
              <div>
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <p className="text-sm opacity-75 mt-1 leading-relaxed">{item.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

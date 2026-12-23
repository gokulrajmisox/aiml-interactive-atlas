import React from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

/**
 * Adapted from Gokulraj Templates: 01-awwwards-clones/ali-sanati-r3f-gsap/src/sections/ServiceSummary.jsx
 */
export default function SyllabusKinetic() {
  useGSAP(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const anims = [
      { id: "#kin-1", xPercent: 14 },
      { id: "#kin-2", xPercent: -18 },
      { id: "#kin-3", xPercent: 22 },
      { id: "#kin-4", xPercent: -14 },
    ];

    anims.forEach(({ id, xPercent }) => {
      gsap.to(id, {
        xPercent,
        scrollTrigger: {
          trigger: id,
          scrub: true,
        },
      });
    });
  }, []);

  return (
    <section
      aria-label="Course themes"
      className="py-20 sm:py-28 overflow-hidden font-light leading-tight text-center text-3xl sm:text-5xl lg:text-7xl tracking-tight text-[#0d0d0c] select-none"
    >
      <div id="kin-1">
        <p>Search &amp; Rational Agents</p>
      </div>
      <div id="kin-2" className="flex items-center justify-center gap-4 mt-2 sm:translate-x-10">
        <p className="font-normal">Logic</p>
        <div className="w-10 h-0.5 sm:w-24 bg-[#cfa355]" />
        <p className="font-serif italic text-[#393632]">Bayesian Networks</p>
      </div>
      <div id="kin-3" className="flex items-center justify-center gap-4 mt-2 sm:-translate-x-12">
        <p>Regression</p>
        <div className="w-10 h-0.5 sm:w-24 bg-[#cfa355]" />
        <p className="font-serif italic text-[#393632]">SVM &amp; Trees</p>
        <div className="w-10 h-0.5 sm:w-24 bg-[#cfa355] hidden md:block" />
        <p className="hidden md:block">Ensembles</p>
      </div>
      <div id="kin-4" className="mt-2 sm:translate-x-16">
        <p className="text-[#6f6f5c]">Clustering &amp; Unsupervised ML</p>
      </div>
    </section>
  );
}

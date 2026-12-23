import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { useLearning } from "../store/useLearningStore";

export default function AboutPage() {
  const { data } = useLearning();

  return (
    <article className="max-w-3xl mx-auto px-5 sm:px-10 py-10 space-y-8 text-[#0d0d0c]">
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase tracking-wider hover:bg-[#0d0d0c] hover:text-[#e5e5e0]"
      >
        <ArrowLeft size={14} /> Home
      </Link>

      <header className="space-y-3 pb-6 border-b border-[#0d0d0c]/15">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#6f6f5c]">
          About · Sources &amp; Disclaimer
        </p>
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight">About this guide</h1>
      </header>

      <p className="text-base sm:text-lg leading-relaxed text-[#393632]">
        This is a free study guide for the course{" "}
        <strong className="text-[#0d0d0c]">
          Foundations of Artificial Intelligence and Machine Learning
        </strong>
        . It explains every topic in the syllabus and in the unit notes, in plain English, with
        interactive diagrams, key points and quizzes.
      </p>

      <section id="disclaimer" className="p-6 rounded-2xl border border-[#0d0d0c]/15 bg-white space-y-2">
        <h2 className="text-xl font-semibold">Disclaimer</h2>
        <p className="text-sm sm:text-base text-[#393632] leading-relaxed">
          This guide helps you study. It is{" "}
          <strong className="text-[#0d0d0c]">not an official course resource</strong>. It can contain
          mistakes, and it cannot replace your prescribed textbooks and class notes. Always check
          against them. They are the final word for your exams.
        </p>
      </section>

      <section id="sources" className="space-y-3">
        <h2 className="text-2xl font-semibold">Sources</h2>
        <p className="text-[#393632]">
          Topic pages are written from these sources, in this order of priority:
        </p>
        <ol className="list-decimal pl-6 space-y-2 text-[#393632]">
          <li>
            <strong className="text-[#0d0d0c]">The unit notes and slides</strong> for Units 1 to 5.
          </li>
          <li>
            <strong className="text-[#0d0d0c]">The prescribed textbooks.</strong> {data.books.aima};{" "}
            {data.books.alpaydin}.
          </li>
          <li>
            <strong className="text-[#0d0d0c]">Other sources,</strong> only to fill gaps, and always
            cited on the page.
          </li>
        </ol>
        <p className="text-sm text-[#6f6f5c]">
          The guide gives section titles as well as numbers, so you can find the same material in
          other editions of the textbooks.
        </p>
      </section>

      <section id="errors" className="space-y-2 pt-4 border-t border-[#0d0d0c]/15">
        <h2 className="text-2xl font-semibold">Reporting mistakes</h2>
        <p className="text-[#393632]">
          Please tell your teacher, or open an issue on the{" "}
          <a
            href="https://github.com/WalterVetrivel/aiml_study_guide/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline text-[#0d0d0c] hover:text-[#b84a27]"
          >
            project&apos;s GitHub page <ExternalLink size={13} />
          </a>
          .
        </p>
      </section>
    </article>
  );
}

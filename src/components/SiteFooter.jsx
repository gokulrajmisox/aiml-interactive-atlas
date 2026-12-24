import React from "react";
import { Link } from "react-router-dom";
import {
  BookA,
  CodeXml,
  FileQuestion,
  FlaskConical,
  Info,
  ListChecks,
  NotebookPen,
  ScrollText,
} from "lucide-react";

const FOOTER_LINKS = [
  { to: "/problems", label: "Problems Hub", icon: NotebookPen },
  { to: "/problems/revision", label: "Exam Revision", icon: ScrollText },
  { to: "/problems/formulas", label: "Formulas", icon: CodeXml },
  { to: "/problems/practice", label: "Practice Studio", icon: ListChecks },
  { to: "/quiz", label: "Master quiz", icon: FileQuestion },
  { to: "/glossary", label: "Glossary", icon: BookA },
  { to: "/labs", label: "Labs", icon: FlaskConical },
  { to: "/about", label: "About this guide", icon: Info },
];

export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[#0d0d0c]/15 bg-[#efefe9] px-5 sm:px-10 py-10 text-[#0d0d0c]">
      <div className="max-w-5xl mx-auto flex flex-col items-center text-center gap-6">
        <p className="max-w-2xl px-5 py-3.5 rounded-xl border border-[#0d0d0c]/12 bg-white text-sm text-[#393632] leading-relaxed">
          <strong className="text-[#0d0d0c]">This guide helps you study.</strong> Always check
          against your prescribed textbooks and class notes, which are the final word for your
          exams. This is not an official course resource.
        </p>

        <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-sm font-medium">
          {FOOTER_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="inline-flex items-center gap-1.5 text-[#393632] hover:text-[#b84a27] transition-colors"
                >
                  <Icon size={15} aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <a
              href="https://github.com/WalterVetrivel/aiml_study_guide"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#393632] hover:text-[#b84a27] transition-colors"
            >
              <CodeXml size={15} aria-hidden="true" />
              <span>Source on GitHub</span>
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}

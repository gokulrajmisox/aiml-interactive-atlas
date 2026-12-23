import React from "react";
import { useLearning } from "../store/useLearningStore";
import GlossarySection from "../sections/GlossarySection";

export default function GlossaryPage() {
  const { data } = useLearning();
  return <GlossarySection glossary={data.glossary} books={data.books} />;
}

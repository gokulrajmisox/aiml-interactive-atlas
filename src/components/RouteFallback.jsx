import React from "react";

export default function RouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page content"
      className="max-w-5xl mx-auto px-6 sm:px-10 py-12 space-y-8 animate-pulse"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="h-7 w-24 rounded-full bg-[#0d0d0c]/10" />
        <div className="h-4 w-48 rounded bg-[#0d0d0c]/10" />
      </div>
      <div className="space-y-4 pb-8 border-b border-[#0d0d0c]/12">
        <div className="h-4 w-44 rounded bg-[#0d0d0c]/10" />
        <div className="h-12 w-3/4 rounded-xl bg-[#0d0d0c]/12" />
        <div className="h-5 w-2/3 rounded bg-[#0d0d0c]/8" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="h-48 rounded-2xl bg-[#0d0d0c]/8" />
        <div className="h-48 rounded-2xl bg-[#0d0d0c]/8" />
      </div>
    </div>
  );
}

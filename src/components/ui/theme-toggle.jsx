import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../store/useThemeStore";

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

/**
 * Sliding pill ThemeToggle adapted from 21st.dev/@ayushmxxn/components/theme-toggle,
 * connected to our persisted ThemeProvider (Light ivory <-> Dark #090909 technical grid).
 */
export function ThemeToggle({ className = "" }) {
  const { isDark, toggleTheme } = useTheme();

  const onKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleTheme();
    }
  };

  return (
    <div
      data-magnetic
      data-theme-toggle
      className={cn(
        "flex w-16 h-8 p-1 rounded-full cursor-pointer transition-all duration-300 shrink-0",
        isDark
          ? "bg-zinc-950 border border-zinc-700"
          : "bg-white border border-zinc-300",
        className
      )}
      onClick={toggleTheme}
      onKeyDown={onKeyDown}
      role="button"
      tabIndex={0}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
    >
      <div className="flex justify-between items-center w-full">
        <div
          className={cn(
            "flex justify-center items-center w-6 h-6 rounded-full transition-transform duration-300",
            isDark
              ? "translate-x-0 bg-zinc-800"
              : "translate-x-8 bg-zinc-200"
          )}
        >
          {isDark ? (
            <Moon className="w-4 h-4 text-white" strokeWidth={1.5} />
          ) : (
            <Sun className="w-4 h-4 text-zinc-800" strokeWidth={1.5} />
          )}
        </div>
        <div
          className={cn(
            "flex justify-center items-center w-6 h-6 rounded-full transition-transform duration-300",
            isDark ? "bg-transparent" : "-translate-x-8"
          )}
        >
          {isDark ? (
            <Sun className="w-4 h-4 text-zinc-500" strokeWidth={1.5} />
          ) : (
            <Moon className="w-4 h-4 text-zinc-900" strokeWidth={1.5} />
          )}
        </div>
      </div>
    </div>
  );
}

export default ThemeToggle;

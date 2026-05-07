import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

export default function ThemeToggle({ className = "" }) {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  return (
    <button
      data-testid="theme-toggle-btn"
      onClick={toggle}
      aria-label="Toggle theme"
      className={`relative h-9 w-9 inline-flex items-center justify-center rounded-full border border-foreground/15 hover:border-gold transition-colors ${className}`}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-gold" strokeWidth={1.5} />
      ) : (
        <Moon className="h-4 w-4 text-foreground" strokeWidth={1.5} />
      )}
    </button>
  );
}

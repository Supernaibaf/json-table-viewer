import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ThemePreference } from "@/lib/theme";

const themes = [
  {
    value: "system",
    label: "System theme",
    icon: (
      <>
        <rect x="3" y="4" width="18" height="13" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </>
    ),
  },
  {
    value: "light",
    label: "Light theme",
    icon: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
      </>
    ),
  },
  {
    value: "dark",
    label: "Dark theme",
    icon: <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />,
  },
] as const;

export function ThemeSwitcher({
  value,
  onChange,
}: {
  value: ThemePreference;
  onChange: (value: ThemePreference) => void;
}) {
  return (
    <div role="group" aria-label="Theme" className="flex items-center rounded-lg border bg-card p-0.5 shadow-xs">
      {themes.map((theme) => (
        <Tooltip key={theme.value}>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant={theme.value === value ? "default" : "ghost"}
                size="icon-sm"
                aria-label={theme.label}
                aria-pressed={theme.value === value}
                onClick={() => onChange(theme.value)}
              />
            }
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {theme.icon}
            </svg>
          </TooltipTrigger>
          <TooltipContent>{theme.label}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}

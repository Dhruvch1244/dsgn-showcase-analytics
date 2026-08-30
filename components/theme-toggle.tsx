"use client";

import { useSyncExternalStore } from "react";
import { Button } from "@/components/dsgn/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/dsgn/tooltip";
import { IconMoon, IconSun } from "@/components/icons";
import { readServerTheme, readTheme, subscribeToTheme, toggleTheme } from "@/lib/theme";

/**
 * useSyncExternalStore, not useState + useEffect: the theme genuinely lives
 * outside React (see lib/theme.ts), and this hook is the one that reads an
 * external source correctly across hydration — it renders the server
 * snapshot during hydration and swaps to the live DOM value immediately
 * after, with no mismatch warning and no post-paint icon flip.
 */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeToTheme, readTheme, readServerTheme);
  const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => toggleTheme()}
          aria-label={label}
          aria-pressed={theme === "dark"}
        >
          {theme === "dark" ? (
            <IconSun className="h-4.5 w-4.5" />
          ) : (
            <IconMoon className="h-4.5 w-4.5" />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

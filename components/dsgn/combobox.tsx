"use client";

import * as React from "react";
// LOCAL FIX (upstream bug): the published registry ships these as
// sibling-relative imports ("../button/button"). Those only resolve inside
// the registry's own src/ tree, where each component has its own folder — in
// a consumer project every component lands flat in components/dsgn/, so they
// 404 at build time. Rewritten to the "@" alias by hand; the same fix is in
// alert-dialog.tsx. `dsgn update combobox` will reintroduce the break.
import { Button } from "@/components/dsgn/button";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/dsgn/popover";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/dsgn/command";
import { cn } from "@/lib/utils";

// A genuine composed component, not a recipe — Combobox has no meaningful
// standalone form (unlike, say, a settings-panel recipe), it's always this
// exact composition of Popover + Command + Button. No new primitive-library
// dependency: both cmdk and @radix-ui/react-popover are already registry
// dependencies via the Command and Popover components this one installs
// alongside.
export interface ComboboxOption {
  value: string;
  label: string;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  className?: string;
}

export function Combobox({
  options,
  value,
  onValueChange,
  placeholder = "Select an option...",
  searchPlaceholder = "Search...",
  emptyText = "No results found.",
  className,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const selected = options.find((option) => option.value === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between font-normal", !selected && "text-muted-foreground", className)}
        >
          {selected ? selected.label : placeholder}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4 shrink-0 opacity-50">
            <path d="m7 9 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Button>
      </PopoverTrigger>
      {/* LOCAL FIX (upstream bug): the registry ships this width utility in
          Tailwind v3's square-bracket form for a bare custom property. v4
          requires the parenthesis form; the bracket form compiles to the
          invalid declaration `width: --radix-...` (no var() wrapper) and the
          browser drops it, so the popover silently ignores the trigger width
          it is supposed to match. Verified in the compiled CSS, not assumed.
          The comment deliberately avoids repeating the broken class literally
          — Tailwind scans comments too, and would re-emit the dead rule. */}
      <PopoverContent className="w-(--radix-popover-trigger-width) p-0">
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.label}
                  onSelect={() => {
                    onValueChange?.(option.value === value ? "" : option.value);
                    setOpen(false);
                  }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className={cn("mr-2 h-4 w-4 shrink-0", option.value === value ? "opacity-100" : "opacity-0")}
                  >
                    <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

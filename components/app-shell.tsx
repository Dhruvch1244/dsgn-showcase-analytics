"use client";

import { useCallback, useEffect, useState } from "react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/dsgn/sheet";
import { AlertsView } from "@/components/alerts-view";
import { CommandPalette } from "@/components/command-palette";
import { EventsView } from "@/components/events-view";
import { OverviewView } from "@/components/overview-view";
import { RetentionView } from "@/components/retention-view";
import { SettingsSheet } from "@/components/settings-sheet";
import { Sidebar } from "@/components/sidebar";
import { TeamView } from "@/components/team-view";
import { TopBar } from "@/components/top-bar";
import { toggleTheme } from "@/lib/theme";
import { VIEW_BY_ID, type ViewId } from "@/lib/views";

export function AppShell() {
  const [view, setView] = useState<ViewId>("overview");
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [focusedEventId, setFocusedEventId] = useState<string | null>(null);

  /* One keydown listener for the whole app rather than one per surface —
     the same reason the philosophy asks for a single scheduler: every
     shortcut resolves in one place, so two of them can't disagree about
     what an open modal should suppress. */
  useEffect(() => {
    /*
     * A window-level shortcut fires even while a Radix modal owns the page,
     * which is a real bug rather than a nicety: opening the palette from
     * inside an open Sheet renders it outside that Sheet's focus trap and
     * underneath its `aria-hidden`, so it is visible but not focusable and
     * not announced. The DOM is the only reliable source of truth for "is a
     * modal open" here — the event sheet's state lives inside EventsView, so
     * this component cannot ask React for it without lifting state that has
     * no other reason to move up.
     */
    function aModalIsOpen() {
      return document.querySelector(
        '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]',
      ) !== null;
    }

    function onKeyDown(event: KeyboardEvent) {
      const meta = event.metaKey || event.ctrlKey;
      if (!meta) return;
      const key = event.key.toLowerCase();
      if (key !== "k" && key !== ",") return;
      // Closing the palette must keep working even though the palette itself
      // is a dialog, so the guard only blocks *opening* on top of a modal.
      if (aModalIsOpen() && !(key === "k" && searchOpen)) return;

      event.preventDefault();
      if (key === "k") setSearchOpen((prev) => !prev);
      else setSettingsOpen(true);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  const navigate = useCallback((next: ViewId) => {
    setView(next);
    setNavOpen(false);
    setFocusedEventId(null);
  }, []);

  const selectEvent = useCallback((eventId: string) => {
    setView("events");
    setNavOpen(false);
    setFocusedEventId(eventId);
  }, []);


  const meta = VIEW_BY_ID[view];

  return (
    <div className="min-h-dvh">
      {/* Desktop rail. Fixed rather than sticky so the main column's scroll
          never drags it, and hidden below lg where the Sheet takes over. */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 border-r border-border bg-card lg:block">
        <Sidebar
          activeView={view}
          onNavigate={navigate}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      </aside>

      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent side="left" className="w-72 p-0 sm:max-w-xs">
          {/* Radix logs a console warning for a Dialog without a Title or
              Description; the nav has neither visually, so both are sr-only
              rather than omitted. */}
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Switch between views in this workspace.
          </SheetDescription>
          <Sidebar
            activeView={view}
            onNavigate={navigate}
            onOpenSettings={() => {
              setNavOpen(false);
              setSettingsOpen(true);
            }}
          />
        </SheetContent>
      </Sheet>

      <div className="lg:pl-60">
        <TopBar
          activeView={view}
          onOpenNav={() => setNavOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <main className="mx-auto w-full max-w-[90rem] px-4 py-6 sm:px-6 sm:py-8">
          <div className="mb-6 flex flex-col gap-1">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{meta.title}</h1>
            <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
              {meta.description}
            </p>
          </div>

          {view === "overview" ? <OverviewView /> : null}
          {view === "events" ? (
            <EventsView
              focusedEventId={focusedEventId}
              onFocusHandled={() => setFocusedEventId(null)}
            />
          ) : null}
          {view === "retention" ? <RetentionView /> : null}
          {view === "team" ? <TeamView /> : null}
          {view === "alerts" ? <AlertsView /> : null}
        </main>
      </div>

      <CommandPalette
        open={searchOpen}
        onOpenChange={setSearchOpen}
        onNavigate={navigate}
        onOpenSettings={() => setSettingsOpen(true)}
        onSelectEvent={selectEvent}
        onToggleTheme={() => toggleTheme()}
      />

      <SettingsSheet open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}

import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { TooltipProvider } from "@/components/dsgn/tooltip";
import { Toaster } from "@/components/dsgn/toaster";
import "./globals.css";

/*
 * Geist, not a system stack and not Inter.
 *
 * The corporate voice calls for "system-native sans, or a geometric grotesk
 * that reads the same", and names Next.js's own surfaces as one of its three
 * references. Geist is that grotesk: it holds together at 11px in a dense
 * table and at 30px in a page title without needing a second family, which
 * is the whole requirement for this voice — hierarchy comes from size and
 * weight, not from a contrasting display face.
 */
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Halyard — Product analytics",
  description:
    "Halyard is a fictional product analytics workspace, built to demonstrate the dsgn component registry and design philosophy in its corporate voice.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0b" },
  ],
};

/*
 * Theme is resolved before first paint, not in an effect. An effect runs
 * after the first paint, so a dark-mode visitor gets a full frame of
 * near-white first — a flash that is far more noticeable in this voice than
 * in a mid-tone one, because the two backgrounds sit at opposite ends of the
 * lightness range. Kept deliberately tiny and wrapped in try/catch: a
 * blocking script that throws (Safari private mode denies localStorage) would
 * stall the parser on every page.
 */
const THEME_SCRIPT = `(function(){try{var s=localStorage.getItem("halyard-theme");var t=s==="light"||s==="dark"?s:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.setAttribute("data-theme",t);}catch(e){document.documentElement.setAttribute("data-theme","light");}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <TooltipProvider delayDuration={200} skipDelayDuration={400}>
          {children}
        </TooltipProvider>
        {/*
          Mounted at the root, and specifically not inside any wrapper that
          sets a CSS transform. ToastViewport is position:fixed and does not
          self-portal; a transformed ancestor would create a new containing
          block and quietly re-anchor the toasts to that element instead of
          the viewport.
        */}
        <Toaster />
      </body>
    </html>
  );
}

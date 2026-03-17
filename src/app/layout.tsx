import type { Metadata } from "next";
import { instrumentSerif, dmSans, jetbrainsMono } from "@/lib/fonts";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { KeyboardShortcuts } from "@/components/layout/keyboard-shortcuts";
import { GlobalShortcuts } from "@/components/layout/global-shortcuts";
import { CommandPalette } from "@/components/command-palette";
import { StartPathDialog } from "@/components/learning/start-path-dialog";
import { DeepSearchDialog } from "@/components/notes/deep-search-dialog";
import { Toaster } from "@/components/ui/sonner";
import { ConfettiContainer } from "@/components/ui/confetti";
import { cn } from "@/lib/utils";
import "./globals.css";

export const metadata: Metadata = {
  title: "NEXUS — Digital Garden",
  description: "Your personal knowledge garden for mastering computer science",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={cn(
        instrumentSerif.variable,
        dmSans.variable,
        jetbrainsMono.variable
      )}
    >
      <body className="bg-garden-bg text-garden-text font-sans antialiased">
        {/*
          Theme init: runs synchronously before paint to avoid FOUC.
          Defaults to dark when no preference is stored (preserves legacy behaviour).
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('nexus-theme');if(t==='light'){document.documentElement.classList.remove('dark')}else{document.documentElement.classList.add('dark')}}catch(e){}`,
          }}
        />
        {/* Subtle noise texture overlay — lower opacity in light mode via CSS */}
        <div
          id="noise-overlay"
          className="fixed inset-0 z-0 pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`,
            backgroundSize: "256px",
          }}
          aria-hidden="true"
        />

        <TooltipProvider>
          <div className="relative z-10 flex min-h-screen">
            <Sidebar />
            <main className="flex-1 flex flex-col min-w-0">
              <Topbar />
              <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">{children}</div>
            </main>
          </div>
          <MobileNav />
          <KeyboardShortcuts />
          <GlobalShortcuts />
          <CommandPalette />
          <StartPathDialog variant="hidden" />
          <DeepSearchDialog />
          <Toaster position="bottom-right" richColors={false} />
          <ConfettiContainer />
        </TooltipProvider>
      </body>
    </html>
  );
}

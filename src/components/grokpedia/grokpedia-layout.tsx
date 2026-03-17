import { cn } from "@/lib/utils";

interface GrokpediaLayoutProps {
  children: React.ReactNode;
  className?: string;
}

export function GrokpediaLayout({ children, className }: GrokpediaLayoutProps) {
  return (
    <div
      className={cn(
        "galactic galactic-starfield",
        "min-h-[calc(100vh-4rem)] -m-4 md:-m-6 p-4 md:p-6",
        "relative overflow-hidden",
        className,
      )}
    >
      {/* Nebula decoration — top left */}
      <div
        className="galactic-nebula fixed -top-32 -left-32 w-96 h-96 rounded-full blur-3xl"
        aria-hidden="true"
      />
      {/* Nebula decoration — bottom right */}
      <div
        className="galactic-nebula fixed -bottom-24 -right-24 w-80 h-80 rounded-full blur-3xl"
        style={{ background: "radial-gradient(ellipse at center, rgba(0,212,255,0.06) 0%, rgba(168,85,247,0.03) 50%, transparent 70%)" }}
        aria-hidden="true"
      />
      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}

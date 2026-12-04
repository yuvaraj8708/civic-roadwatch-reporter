import { Link, useRouterState } from "@tanstack/react-router";
import { MapPin, Search, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring rounded-md">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ShieldAlert className="h-5 w-5 text-teal" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-bold tracking-tight text-foreground">
              Be Fixed
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">
              Civic Road Reporting · Prototype
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/track"
            search={{ ref: undefined }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname === "/track"
                ? "bg-secondary text-foreground"
                : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
            )}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Track</span>
          </Link>
          <Link
            to="/report"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition-all active:scale-[0.98]",
              pathname === "/report"
                ? "bg-primary text-primary-foreground"
                : "bg-teal text-teal-foreground hover:bg-teal/90",
            )}
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            <span>Report</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
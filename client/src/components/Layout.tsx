import { Link, useLocation } from "wouter";
import { Activity, History, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-panel border-b border-border/40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-white shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform duration-300">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-foreground">
                  Aman<span className="text-primary">AI</span>
                </h1>
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest leading-none">
                  Health Assistant
                </p>
              </div>
            </div>
          </Link>

          <nav className="flex items-center gap-1 sm:gap-2">
            <Link href="/">
              <button
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-2",
                  location === "/" 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-muted"
                )}
              >
                <Activity className="w-4 h-4" />
                <span className="hidden sm:inline">Assessment</span>
              </button>
            </Link>
            <Link href="/history">
              <button
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-2",
                  location === "/history" 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-muted"
                )}
              >
                <History className="w-4 h-4" />
                <span className="hidden sm:inline">History</span>
              </button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col max-w-5xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>
      
      {/* Footer */}
      <footer className="py-6 text-center text-xs text-muted-foreground border-t border-border/40 bg-white/30">
        <p>© {new Date().getFullYear()} AmanAI Platform. Not a substitute for professional medical advice.</p>
        <p className="mt-1">In case of emergency, call your local emergency number immediately.</p>
      </footer>
    </div>
  );
}

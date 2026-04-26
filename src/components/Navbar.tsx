import { Link, useNavigate } from "@tanstack/react-router";
import { Sparkles, LogOut, LayoutDashboard, FileText, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/40 border-b border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group" onClick={closeMobileMenu}>
          <div className="relative h-9 w-9 rounded-lg bg-gradient-to-br from-[var(--neon-purple)] to-[var(--neon-blue)] flex items-center justify-center shadow-[var(--shadow-neon)] group-hover:scale-110 transition-transform">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="font-display font-bold text-lg sm:text-xl tracking-tight">
            Write<span className="text-gradient">Genius</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-2">
          {user ? (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/analyze"><FileText className="h-4 w-4" /> Analyze</Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/dashboard"><LayoutDashboard className="h-4 w-4" /> Dashboard</Link>
              </Button>
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full glass">
                <div className="h-7 w-7 rounded-full bg-gradient-to-br from-[var(--neon-pink)] to-[var(--neon-purple)] flex items-center justify-center text-xs font-bold">
                  {(user.email ?? "U")[0].toUpperCase()}
                </div>
                <span className="text-sm text-muted-foreground max-w-[140px] truncate">{user.email}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => { await signOut(); navigate({ to: "/" }); }}
              >
                <LogOut className="h-4 w-4" /> Logout
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild><Link to="/login">Login</Link></Button>
              <Button variant="neon" size="sm" asChild><Link to="/signup">Get Started</Link></Button>
            </>
          )}
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden p-2 hover:bg-white/10 rounded-lg transition-colors"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-background/80 backdrop-blur-xl">
          <nav className="flex flex-col px-4 py-4 space-y-3">
            {user ? (
              <>
                <div className="flex items-center gap-2 px-3 py-2 rounded-full glass">
                  <div className="h-7 w-7 rounded-full bg-gradient-to-br from-[var(--neon-pink)] to-[var(--neon-purple)] flex items-center justify-center text-xs font-bold">
                    {(user.email ?? "U")[0].toUpperCase()}
                  </div>
                  <span className="text-sm text-muted-foreground truncate">{user.email}</span>
                </div>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild onClick={closeMobileMenu}>
                  <Link to="/analyze"><FileText className="h-4 w-4" /> Analyze</Link>
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild onClick={closeMobileMenu}>
                  <Link to="/dashboard"><LayoutDashboard className="h-4 w-4" /> Dashboard</Link>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                  onClick={async () => { await signOut(); navigate({ to: "/" }); closeMobileMenu(); }}
                >
                  <LogOut className="h-4 w-4" /> Logout
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" className="w-full justify-start" asChild onClick={closeMobileMenu}><Link to="/login">Login</Link></Button>
                <Button variant="neon" size="sm" className="w-full justify-start" asChild onClick={closeMobileMenu}><Link to="/signup">Get Started</Link></Button>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

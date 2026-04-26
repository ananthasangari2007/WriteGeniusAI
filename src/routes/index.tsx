import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, ShieldCheck, BarChart3, FileSearch, Wand2, Zap } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WriteGenius AI — Smart Writing Assistant" },
      { name: "description", content: "Grammar, plagiarism, readability and tone — all powered by AI in a futuristic dashboard." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative px-4 pt-12 sm:pt-20 pb-16 sm:pb-24 text-center">
        <div className="mx-auto max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full glass text-xs font-medium animate-float">
            <Sparkles className="h-3.5 w-3.5 text-[var(--neon-cyan)]" />
            <span className="hidden sm:inline">AI-powered writing intelligence</span>
            <span className="sm:hidden">AI Writing Intelligence</span>
          </div>
          <h1 className="mt-4 sm:mt-6 text-3xl sm:text-5xl lg:text-7xl font-bold tracking-tight leading-tight">
            Write smarter with <span className="text-gradient">WriteGenius AI</span>
          </h1>
          <p className="mt-4 sm:mt-6 text-sm sm:text-lg text-muted-foreground max-w-2xl mx-auto px-2">
            Detect grammar mistakes, scan for plagiarism, measure readability, and analyze tone —
            all in one beautifully crafted assistant.
          </p>
          <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Button variant="neon" size="lg" className="w-full sm:w-auto" asChild>
              <Link to="/signup"><Zap className="h-5 w-5" /> Start Free</Link>
            </Button>
            <Button variant="outline" size="lg" className="w-full sm:w-auto" asChild>
              <Link to="/login">Sign In</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 pb-24">
        <div className="mx-auto max-w-6xl grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Wand2, title: "Grammar Genius", desc: "Real-time error detection with intelligent suggestions powered by LanguageTool." },
            { icon: ShieldCheck, title: "Plagiarism Shield", desc: "TF-IDF + cosine similarity scoring against a reference corpus." },
            { icon: FileSearch, title: "Readability Score", desc: "Flesch Reading Ease score so you know exactly who can read your writing." },
            { icon: BarChart3, title: "Tone Detection", desc: "Instantly classify your writing as Positive, Negative or Neutral." },
            { icon: Sparkles, title: "Keyword Density", desc: "Top recurring keywords with frequency percentages." },
            { icon: Zap, title: "PDF Reports", desc: "Export beautifully formatted analysis reports with one click." },
          ].map((f) => (
            <div key={f.title} className="glass p-6 hover:border-[var(--neon-purple)] transition-all hover:scale-[1.02]">
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-[var(--neon-purple)] to-[var(--neon-blue)] flex items-center justify-center mb-4 shadow-[var(--shadow-glow-blue)]">
                <f.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} WriteGenius AI · Built with intelligence
      </footer>
    </div>
  );
}

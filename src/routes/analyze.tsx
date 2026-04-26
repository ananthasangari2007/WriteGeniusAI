import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { useAuth, saveHistoryRow } from "@/lib/auth";
import { toast } from "sonner";
import {
  checkGrammar, type GrammarMatch,
  keywordDensity, fleschReadingEase, detectTone,
  plagiarismScore, REFERENCE_CORPUS, wordCount,
} from "@/lib/analyzer";
import {
  Upload, Wand2, Save, FileDown, Loader2, AlertCircle, CheckCircle2,
  Smile, Frown, Meh, BookOpen, ShieldAlert, Hash,
} from "lucide-react";
import jsPDF from "jspdf";

export const Route = createFileRoute("/analyze")({
  head: () => ({ meta: [{ title: "Analyze — WriteGenius AI" }] }),
  component: AnalyzePage,
});

interface Result {
  grammar: GrammarMatch[];
  plagiarism: number;
  readability: number;
  tone: { label: "Positive" | "Negative" | "Neutral"; score: number };
  keywords: { word: string; count: number; pct: number }[];
  words: number;
}

function AnalyzePage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
  }, [user, loading, navigate]);

  const handleFile = async (f: File | null) => {
    if (!f) return;
    if (f.size > 1_000_000) { toast.error("File must be under 1 MB"); return; }
    const txt = await f.text();
    setText(txt);
    toast.success(`Loaded ${f.name}`);
  };

  const analyze = async () => {
    const trimmed = text.trim();
    if (trimmed.length < 10) { toast.error("Please enter at least 10 characters"); return; }
    if (trimmed.length > 10_000) { toast.error("Text must be under 10 000 chars"); return; }
    setRunning(true);
    try {
      const grammar = await checkGrammar(trimmed);
      const r: Result = {
        grammar,
        plagiarism: plagiarismScore(trimmed, REFERENCE_CORPUS),
        readability: fleschReadingEase(trimmed),
        tone: detectTone(trimmed),
        keywords: keywordDensity(trimmed),
        words: wordCount(trimmed),
      };
      setResult(r);
      toast.success("Analysis complete");
    } catch (e) {
      toast.error("Analysis failed");
    } finally {
      setRunning(false);
    }
  };

  const saveToHistory = async () => {
    if (!result || !user) return;
    saveHistoryRow({
      text_content: text.trim().slice(0, 10_000),
      grammar_errors: result.grammar.length,
      plagiarism: result.plagiarism,
      readability: result.readability,
      tone: result.tone.label,
      word_count: result.words,
    });
    toast.success("Saved to dashboard");
  };

  const exportPDF = () => {
    if (!result) return;
    const doc = new jsPDF();
    let y = 15;
    doc.setFontSize(20); doc.text("WriteGenius AI — Analysis Report", 14, y); y += 10;
    doc.setFontSize(10); doc.setTextColor(120);
    doc.text(new Date().toLocaleString(), 14, y); y += 10;
    doc.setTextColor(0); doc.setFontSize(13);
    doc.text("Summary", 14, y); y += 7;
    doc.setFontSize(11);
    [
      `Words: ${result.words}`,
      `Grammar issues: ${result.grammar.length}`,
      `Plagiarism: ${result.plagiarism}%`,
      `Readability (Flesch): ${result.readability}`,
      `Tone: ${result.tone.label} (${result.tone.score})`,
    ].forEach((line) => { doc.text(line, 14, y); y += 6; });
    y += 4;
    doc.setFontSize(13); doc.text("Top Keywords", 14, y); y += 6;
    doc.setFontSize(11);
    result.keywords.forEach((k) => { doc.text(`• ${k.word} — ${k.count}× (${k.pct}%)`, 14, y); y += 5; });
    y += 4;
    doc.setFontSize(13); doc.text("Grammar Suggestions", 14, y); y += 6;
    doc.setFontSize(10);
    result.grammar.slice(0, 20).forEach((g) => {
      const lines = doc.splitTextToSize(`• ${g.message}${g.replacements.length ? ` → ${g.replacements.join(", ")}` : ""}`, 180);
      if (y > 270) { doc.addPage(); y = 15; }
      doc.text(lines, 14, y); y += lines.length * 5;
    });
    doc.save(`writegenius-report-${Date.now()}.pdf`);
  };

  const highlighted = useMemo(() => {
    if (!result) return null;
    if (result.grammar.length === 0) return <span>{text}</span>;
    const parts: React.ReactNode[] = [];
    const sorted = [...result.grammar].sort((a, b) => a.offset - b.offset);
    let cursor = 0;
    sorted.forEach((g, i) => {
      if (g.offset > cursor) parts.push(<span key={`t-${i}`}>{text.slice(cursor, g.offset)}</span>);
      parts.push(
        <mark
          key={`m-${i}`}
          title={`${g.message}${g.replacements.length ? ` → ${g.replacements.join(", ")}` : ""}`}
          className="bg-[oklch(0.65_0.25_20_/_0.35)] text-foreground rounded px-0.5 underline decoration-wavy decoration-[var(--destructive)]"
        >
          {text.slice(g.offset, g.offset + g.length)}
        </mark>,
      );
      cursor = g.offset + g.length;
    });
    if (cursor < text.length) parts.push(<span key="end">{text.slice(cursor)}</span>);
    return parts;
  }, [result, text]);

  if (loading || !user) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-4xl font-bold">Smart <span className="text-gradient">Analyzer</span></h1>
            <p className="text-sm sm:text-base text-muted-foreground mt-1">Paste text or upload a .txt file to get instant insights.</p>
          </div>
          <Button variant="outline" size="sm" className="w-full sm:w-auto" asChild><Link to="/dashboard">View Dashboard</Link></Button>
        </div>

        <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Editor */}
          <div className="glass p-3 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
              <h2 className="font-semibold text-sm sm:text-base flex items-center gap-2"><Wand2 className="h-4 w-4 text-[var(--neon-cyan)]" /> Editor</h2>
              <input ref={fileRef} type="file" accept=".txt" hidden onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
              <Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={() => fileRef.current?.click()}>
                <Upload className="h-4 w-4" /> Upload .txt
              </Button>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your text here…"
              className="w-full h-48 sm:h-72 rounded-lg bg-black/30 border border-white/15 p-3 sm:p-4 text-xs sm:text-sm font-mono resize-none focus:outline-none focus:border-[var(--neon-purple)] focus:shadow-[var(--shadow-neon)]"
            />
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mt-3 text-xs text-muted-foreground">
              <span>{text.length} chars · {wordCount(text)} words</span>
              <Button variant="neon" onClick={analyze} disabled={running} className="w-full sm:w-auto">
                {running ? <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing…</> : <><Wand2 className="h-4 w-4" /> Analyze</>}
              </Button>
            </div>
          </div>

          {/* Highlighted output */}
          <div className="glass p-3 sm:p-5">
            <h2 className="font-semibold mb-3 text-sm sm:text-base flex items-center gap-2"><AlertCircle className="h-4 w-4 text-[var(--neon-pink)]" /> Highlighted Text</h2>
            <div className="h-48 sm:h-72 overflow-auto rounded-lg bg-black/30 border border-white/15 p-3 sm:p-4 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">
              {result ? highlighted : <span className="text-muted-foreground">Run analysis to see highlighted errors here.</span>}
            </div>
          </div>
        </div>

        {/* Results */}
        {result && (
          <>
            <div className="grid gap-3 sm:gap-4 grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 mt-6">
              <StatCard icon={AlertCircle} label="Grammar Issues" value={result.grammar.length} hue="pink" />
              <StatCard icon={ShieldAlert} label="Plagiarism" value={`${result.plagiarism}%`} hue="purple" />
              <StatCard icon={BookOpen} label="Readability" value={result.readability} hue="cyan" sub={readingLabel(result.readability)} />
              <StatCard
                icon={result.tone.label === "Positive" ? Smile : result.tone.label === "Negative" ? Frown : Meh}
                label="Tone" value={result.tone.label} hue="blue"
              />
            </div>

            <div className="grid lg:grid-cols-2 gap-4 sm:gap-6 mt-6">
              {/* Suggestions panel */}
              <div className="glass p-3 sm:p-5">
                <h3 className="font-semibold text-sm sm:text-base mb-4 flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[var(--neon-cyan)]" /> Suggestions</h3>
                <div className="space-y-2 sm:space-y-3 max-h-96 overflow-auto pr-2">
                  {result.grammar.length === 0 && (
                    <div className="text-xs sm:text-sm text-muted-foreground">No grammar issues found 🎉</div>
                  )}
                  {result.grammar.map((g, i) => (
                    <div key={i} className="rounded-lg border border-white/10 p-2 sm:p-3 bg-white/5">
                      <p className="text-xs sm:text-sm">{g.message}</p>
                      {g.replacements.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {g.replacements.map((r, j) => (
                            <span key={j} className="text-xs px-2 py-0.5 rounded-full bg-[var(--neon-blue)]/15 border border-[var(--neon-blue)]/40 text-[var(--neon-cyan)]">
                              {r}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Keywords */}
              <div className="glass p-3 sm:p-5">
                <h3 className="font-semibold text-sm sm:text-base mb-4 flex items-center gap-2"><Hash className="h-4 w-4 text-[var(--neon-purple)]" /> Keyword Density</h3>
                <div className="space-y-2">
                  {result.keywords.length === 0 && <p className="text-xs sm:text-sm text-muted-foreground">No keywords yet.</p>}
                  {result.keywords.map((k) => (
                    <div key={k.word}>
                      <div className="flex justify-between text-xs sm:text-sm">
                        <span className="font-medium truncate">{k.word}</span>
                        <span className="text-muted-foreground ml-2 flex-shrink-0">{k.count}× · {k.pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden mt-1">
                        <div
                          className="h-full bg-gradient-to-r from-[var(--neon-purple)] to-[var(--neon-cyan)]"
                          style={{ width: `${Math.min(100, k.pct * 6)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-end">
              <Button variant="outline" onClick={exportPDF} className="w-full sm:w-auto"><FileDown className="h-4 w-4" /> Export PDF</Button>
              <Button variant="neon" onClick={saveToHistory} className="w-full sm:w-auto"><Save className="h-4 w-4" /> Save to Dashboard</Button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function StatCard({
  icon: Icon, label, value, hue, sub,
}: { icon: any; label: string; value: string | number; hue: "pink" | "purple" | "cyan" | "blue"; sub?: string }) {
  const map = {
    pink: "from-[var(--neon-pink)] to-[var(--neon-purple)]",
    purple: "from-[var(--neon-purple)] to-[var(--neon-blue)]",
    cyan: "from-[var(--neon-cyan)] to-[var(--neon-blue)]",
    blue: "from-[var(--neon-blue)] to-[var(--neon-purple)]",
  };
  return (
    <div className="glass p-5 hover:scale-[1.02] transition-transform">
      <div className={`h-10 w-10 rounded-lg bg-gradient-to-br ${map[hue]} flex items-center justify-center mb-3`}>
        <Icon className="h-5 w-5 text-white" />
      </div>
      <div className="text-xs text-muted-foreground uppercase tracking-wide">{label}</div>
      <div className="text-2xl font-bold mt-1">{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>}
    </div>
  );
}

function readingLabel(score: number) {
  if (score >= 90) return "Very Easy";
  if (score >= 70) return "Easy";
  if (score >= 60) return "Standard";
  if (score >= 50) return "Fair";
  if (score >= 30) return "Difficult";
  return "Very Difficult";
}

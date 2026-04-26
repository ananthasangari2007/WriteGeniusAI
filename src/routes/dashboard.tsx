import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { useAuth, loadHistory, deleteHistoryRow, type HistoryRow } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Loader2, Trash2, FileText, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — WriteGenius AI" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState<HistoryRow[]>([]);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) setRows(loadHistory());
  }, [user]);

  const remove = (id: string) => {
    deleteHistoryRow(id);
    setRows((r) => r.filter((x) => x.id !== id));
    toast.success("Deleted");
  };

  const chartData = [...rows].reverse().map((r, i) => ({
    name: `#${i + 1}`,
    grammar: r.grammar_errors,
    plagiarism: Number(r.plagiarism),
    readability: Number(r.readability),
  }));

  const totals = {
    analyses: rows.length,
    avgGrammar: rows.length ? +(rows.reduce((s, r) => s + r.grammar_errors, 0) / rows.length).toFixed(1) : 0,
    avgPlag: rows.length ? +(rows.reduce((s, r) => s + Number(r.plagiarism), 0) / rows.length).toFixed(1) : 0,
    avgRead: rows.length ? +(rows.reduce((s, r) => s + Number(r.readability), 0) / rows.length).toFixed(1) : 0,
  };

  if (loading || !user) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold">Your <span className="text-gradient">Dashboard</span></h1>
            <p className="text-muted-foreground mt-1">Insights across {rows.length} analyses.</p>
          </div>
          <Button variant="neon" asChild><Link to="/analyze"><Plus className="h-4 w-4" /> New Analysis</Link></Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          {[
            { label: "Total Analyses", value: totals.analyses },
            { label: "Avg Grammar Errors", value: totals.avgGrammar },
            { label: "Avg Plagiarism %", value: `${totals.avgPlag}%` },
            { label: "Avg Readability", value: totals.avgRead },
          ].map((k) => (
            <div key={k.label} className="glass p-5">
              <div className="text-xs text-muted-foreground uppercase tracking-wide">{k.label}</div>
              <div className="text-3xl font-bold mt-1 text-gradient">{k.value}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <div className="glass p-5">
            <h3 className="font-semibold mb-4">Grammar & Plagiarism Trend</h3>
            <div className="h-64">
              {chartData.length === 0 ? <Empty /> : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" />
                    <YAxis stroke="rgba(255,255,255,0.5)" />
                    <Tooltip contentStyle={{ background: "rgba(20,15,40,0.95)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 8 }} />
                    <Line type="monotone" dataKey="grammar" stroke="oklch(0.75 0.25 350)" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="plagiarism" stroke="oklch(0.7 0.25 300)" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="glass p-5">
            <h3 className="font-semibold mb-4">Readability Score Trend</h3>
            <div className="h-64">
              {chartData.length === 0 ? <Empty /> : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" />
                    <YAxis stroke="rgba(255,255,255,0.5)" />
                    <Tooltip contentStyle={{ background: "rgba(20,15,40,0.95)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 8 }} />
                    <Bar dataKey="readability" fill="oklch(0.85 0.18 195)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        <div className="glass p-5">
          <h3 className="font-semibold mb-4 flex items-center gap-2"><FileText className="h-4 w-4 text-[var(--neon-cyan)]" /> History</h3>
          {rows.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              No analyses yet. <Link to="/analyze" className="text-[var(--neon-cyan)] hover:underline">Run your first analysis</Link>.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase text-muted-foreground border-b border-white/10">
                  <tr>
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Preview</th>
                    <th className="py-2 pr-3">Words</th>
                    <th className="py-2 pr-3">Grammar</th>
                    <th className="py-2 pr-3">Plag %</th>
                    <th className="py-2 pr-3">Read</th>
                    <th className="py-2 pr-3">Tone</th>
                    <th className="py-2 pr-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-b border-white/5 hover:bg-white/5">
                      <td className="py-3 pr-3 text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</td>
                      <td className="py-3 pr-3 max-w-xs truncate">{r.text_content.slice(0, 80)}…</td>
                      <td className="py-3 pr-3">{r.word_count}</td>
                      <td className="py-3 pr-3">{r.grammar_errors}</td>
                      <td className="py-3 pr-3">{Number(r.plagiarism).toFixed(1)}%</td>
                      <td className="py-3 pr-3">{Number(r.readability).toFixed(1)}</td>
                      <td className="py-3 pr-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs ${
                          r.tone === "Positive" ? "bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)]"
                          : r.tone === "Negative" ? "bg-[var(--destructive)]/20 text-red-300"
                          : "bg-white/10 text-muted-foreground"
                        }`}>{r.tone}</span>
                      </td>
                      <td className="py-3 pr-3">
                        <Button variant="ghost" size="icon" onClick={() => remove(r.id)}>
                          <Trash2 className="h-4 w-4 text-red-400" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function Empty() {
  return <div className="h-full flex items-center justify-center text-sm text-muted-foreground">No data yet — run an analysis.</div>;
}

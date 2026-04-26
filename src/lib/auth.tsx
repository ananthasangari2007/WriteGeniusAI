import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

// Demo localStorage-based auth — no backend required.
interface DemoUser {
  id: string;
  email: string;
  username: string;
}

interface AuthCtx {
  user: DemoUser | null;
  loading: boolean;
  signUp: (email: string, password: string, username: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | undefined>(undefined);
const KEY = "wg_demo_user";

function loadUser(): DemoUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as DemoUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUser(loadUser());
    setLoading(false);
  }, []);

  const persist = (u: DemoUser) => {
    localStorage.setItem(KEY, JSON.stringify(u));
    setUser(u);
  };

  const signUp: AuthCtx["signUp"] = async (email, _password, username) => {
    const u: DemoUser = {
      id: `demo-${Date.now()}`,
      email: email || "demo@writegenius.ai",
      username: username || "Demo User",
    };
    persist(u);
    return { error: null };
  };

  const signIn: AuthCtx["signIn"] = async (email, _password) => {
    const u: DemoUser = {
      id: `demo-${Date.now()}`,
      email: email || "demo@writegenius.ai",
      username: (email?.split("@")[0]) || "Demo User",
    };
    persist(u);
    return { error: null };
  };

  const signOut = async () => {
    localStorage.removeItem(KEY);
    localStorage.removeItem("wg_demo_history");
    setUser(null);
  };

  return (
    <Ctx.Provider value={{ user, loading, signUp, signIn, signOut }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used within AuthProvider");
  return v;
}

// ---- Demo history persistence ----
export interface HistoryRow {
  id: string;
  created_at: string;
  text_content: string;
  grammar_errors: number;
  plagiarism: number;
  readability: number;
  tone: string;
  word_count: number;
}

const HKEY = "wg_demo_history";

export function loadHistory(): HistoryRow[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HKEY);
    return raw ? (JSON.parse(raw) as HistoryRow[]) : [];
  } catch {
    return [];
  }
}

export function saveHistoryRow(row: Omit<HistoryRow, "id" | "created_at">): HistoryRow {
  const full: HistoryRow = {
    ...row,
    id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    created_at: new Date().toISOString(),
  };
  const list = [full, ...loadHistory()].slice(0, 100);
  localStorage.setItem(HKEY, JSON.stringify(list));
  return full;
}

export function deleteHistoryRow(id: string) {
  const list = loadHistory().filter((r) => r.id !== id);
  localStorage.setItem(HKEY, JSON.stringify(list));
}

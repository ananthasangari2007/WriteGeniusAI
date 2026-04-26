// Pure-TS text analysis utilities — equivalent of the Python helpers
// (textstat, textblob, scikit-learn TF-IDF + cosine similarity).

export interface GrammarMatch {
  message: string;
  offset: number;
  length: number;
  replacements: string[];
  rule: string;
}

/** Demo grammar checker — offline heuristic rules so the preview works without a backend. */
const GRAMMAR_RULES: { pattern: RegExp; message: string; replace: (m: string) => string[] }[] = [
  { pattern: /\bi\b/g, message: "The pronoun 'I' should be capitalised.", replace: () => ["I"] },
  { pattern: /\bteh\b/gi, message: "Possible spelling mistake: 'teh' → 'the'.", replace: () => ["the"] },
  { pattern: /\brecieve\b/gi, message: "Spelling: 'recieve' → 'receive'.", replace: () => ["receive"] },
  { pattern: /\bdefinately\b/gi, message: "Spelling: 'definately' → 'definitely'.", replace: () => ["definitely"] },
  { pattern: /\balot\b/gi, message: "'alot' is not a word — use 'a lot'.", replace: () => ["a lot"] },
  { pattern: /\boccured\b/gi, message: "Spelling: 'occured' → 'occurred'.", replace: () => ["occurred"] },
  { pattern: /\bseperate\b/gi, message: "Spelling: 'seperate' → 'separate'.", replace: () => ["separate"] },
  { pattern: /\byour welcome\b/gi, message: "Did you mean 'you're welcome'?", replace: () => ["you're welcome"] },
  { pattern: /\bits a\b/gi, message: "Did you mean 'it's a' (it is a)?", replace: () => ["it's a"] },
  { pattern: /\bdont\b/gi, message: "Missing apostrophe: 'dont' → 'don't'.", replace: () => ["don't"] },
  { pattern: /\bcant\b/gi, message: "Missing apostrophe: 'cant' → 'can't'.", replace: () => ["can't"] },
  { pattern: /\bwont\b/gi, message: "Missing apostrophe: 'wont' → 'won't'.", replace: () => ["won't"] },
  { pattern: /\s{2,}/g, message: "Multiple consecutive spaces detected.", replace: () => [" "] },
  { pattern: /\b(very|really|just|actually)\s+\w+/gi, message: "Consider removing the filler word for stronger writing.", replace: (m) => [m.replace(/^(very|really|just|actually)\s+/i, "")] },
];

export async function checkGrammar(text: string): Promise<GrammarMatch[]> {
  if (!text.trim()) return [];
  const matches: GrammarMatch[] = [];
  for (const rule of GRAMMAR_RULES) {
    const re = new RegExp(rule.pattern.source, rule.pattern.flags);
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      matches.push({
        message: rule.message,
        offset: m.index,
        length: m[0].length,
        replacements: rule.replace(m[0]),
        rule: rule.message.slice(0, 20),
      });
      if (m[0].length === 0) re.lastIndex++;
    }
  }
  // Capitalisation after period
  const sentRe = /([.!?]\s+)([a-z])/g;
  let s: RegExpExecArray | null;
  while ((s = sentRe.exec(text)) !== null) {
    const off = s.index + s[1].length;
    matches.push({
      message: "Sentence should start with a capital letter.",
      offset: off,
      length: 1,
      replacements: [s[2].toUpperCase()],
      rule: "CAP_AFTER_PERIOD",
    });
  }
  return matches.sort((a, b) => a.offset - b.offset);
}

/** Tokenise & remove stop-words. */
const STOP = new Set(
  "a an the and or but if in on at to for of with by from is are was were be been being have has had do does did i you he she it we they them his her its our their this that these those as not no so too very can will just".split(
    " ",
  ),
);
function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z']+/g) ?? []).filter((w) => w.length > 1 && !STOP.has(w));
}

/** Top-N keyword density. */
export function keywordDensity(text: string, n = 8): { word: string; count: number; pct: number }[] {
  const toks = tokenize(text);
  if (!toks.length) return [];
  const freq = new Map<string, number>();
  toks.forEach((t) => freq.set(t, (freq.get(t) ?? 0) + 1));
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([word, count]) => ({ word, count, pct: +((count / toks.length) * 100).toFixed(2) }));
}

/** Flesch Reading Ease score (higher = easier). */
export function fleschReadingEase(text: string): number {
  const sentences = (text.match(/[^.!?]+[.!?]+/g) ?? [text]).length || 1;
  const words = (text.match(/\b\w+\b/g) ?? []).length || 1;
  const syllables = (text.match(/\b\w+\b/g) ?? []).reduce((sum, w) => sum + countSyllables(w), 0);
  const score = 206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words);
  return +Math.max(0, Math.min(100, score)).toFixed(1);
}
function countSyllables(word: string): number {
  word = word.toLowerCase();
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const m = word.match(/[aeiouy]{1,2}/g);
  return m ? m.length : 1;
}

/** Lightweight tone / sentiment using a small lexicon (TextBlob-style polarity). */
const POS = new Set(
  "good great excellent amazing wonderful love best happy fantastic awesome positive enjoy beautiful brilliant superb perfect nice incredible helpful clear improve success".split(" "),
);
const NEG = new Set(
  "bad awful terrible worst hate sad horrible poor negative ugly boring fail stupid wrong angry pain difficult problem error broken weak".split(" "),
);
export function detectTone(text: string): { label: "Positive" | "Negative" | "Neutral"; score: number } {
  const toks = (text.toLowerCase().match(/[a-z']+/g) ?? []);
  let s = 0;
  toks.forEach((t) => {
    if (POS.has(t)) s += 1;
    if (NEG.has(t)) s -= 1;
  });
  const norm = toks.length ? s / Math.sqrt(toks.length) : 0;
  const label = norm > 0.15 ? "Positive" : norm < -0.15 ? "Negative" : "Neutral";
  return { label, score: +norm.toFixed(3) };
}

/** TF-IDF + cosine similarity plagiarism estimator. */
export function plagiarismScore(text: string, corpus: string[]): number {
  if (!text.trim() || corpus.length === 0) return 0;
  const docs = [text, ...corpus].map((d) => tokenize(d));
  const vocab = new Map<string, number>();
  docs.forEach((d) => new Set(d).forEach((w) => vocab.set(w, (vocab.get(w) ?? 0) + 1)));
  const N = docs.length;
  const idf = new Map<string, number>();
  vocab.forEach((df, w) => idf.set(w, Math.log((N + 1) / (df + 1)) + 1));

  const vec = (doc: string[]) => {
    const tf = new Map<string, number>();
    doc.forEach((w) => tf.set(w, (tf.get(w) ?? 0) + 1));
    const v = new Map<string, number>();
    tf.forEach((c, w) => v.set(w, (c / doc.length) * (idf.get(w) ?? 0)));
    return v;
  };
  const cos = (a: Map<string, number>, b: Map<string, number>) => {
    let dot = 0, na = 0, nb = 0;
    a.forEach((va, w) => { dot += va * (b.get(w) ?? 0); na += va * va; });
    b.forEach((vb) => { nb += vb * vb; });
    return na && nb ? dot / (Math.sqrt(na) * Math.sqrt(nb)) : 0;
  };

  const target = vec(docs[0]);
  const sims = docs.slice(1).map((d) => cos(target, vec(d)));
  return +(Math.max(...sims) * 100).toFixed(1);
}

/** Built-in reference corpus so plagiarism % is meaningful out-of-the-box. */
export const REFERENCE_CORPUS: string[] = [
  "Artificial intelligence is intelligence demonstrated by machines, in contrast to the natural intelligence displayed by humans and animals. Leading AI textbooks define the field as the study of intelligent agents.",
  "The quick brown fox jumps over the lazy dog. This sentence is commonly used to display fonts and test keyboards because it contains every letter of the English alphabet.",
  "Climate change refers to long-term shifts in temperatures and weather patterns. These shifts may be natural, but since the 1800s human activities have been the main driver of climate change.",
  "Machine learning is a branch of artificial intelligence and computer science which focuses on the use of data and algorithms to imitate the way that humans learn, gradually improving its accuracy.",
  "To be or not to be, that is the question. Whether tis nobler in the mind to suffer the slings and arrows of outrageous fortune, or to take arms against a sea of troubles.",
  "A computer is a machine that can be programmed to carry out sequences of arithmetic or logical operations automatically. Modern digital electronic computers can perform generic sets of operations known as programs.",
];

export function wordCount(text: string): number {
  return (text.match(/\b\w+\b/g) ?? []).length;
}

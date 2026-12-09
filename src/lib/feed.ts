import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { XMLParser } from "fast-xml-parser";
import { SOURCES, type Source } from "./sources";
import { FIELD_GOALS, type FieldId, type GoalId, type Level } from "./taxonomy";

export type FeedItem = {
  id: string;
  title: string;
  url: string;
  sourceId: string;
  sourceName: string;
  sourceKind: Source["kind"];
  date: string; // ISO
  summary: string;
  fields: FieldId[];
  goals: GoalId[];
  level: Level;
  type: "paper" | "blog";
  upvotes?: number;
};

export type Feed = {
  items: FeedItem[];
  fetchedAt: string;
  okSources: number;
  totalSources: number;
};

const UA = "Mozilla/5.0 (compatible; brogo-reader/1.0; +https://github.com)";
const MAX_AGE_DAYS = 120;
const DEFAULT_TAKE = 4;

/* ───────────────────────── Classification ───────────────────────── */

const FIELD_RULES: [FieldId, RegExp][] = [
  [
    "llms",
    /\b(llms?|language models?|gpt|claude|gemini|llama|qwen|agents?|agentic|prompt(s|ing)?|rag|retrieval|transformers?|tokens?|tokenizer|fine-?tun\w*|rlhf|reasoning|mcp|embeddings?|chatbot|copilot|inference|multimodal|alignment|interpretability)\b/i,
  ],
  [
    "ml",
    /\b(machine learning|neural( networks?)?|deep learning|diffusion|computer vision|image generation|video generation|recommend(er|ation)s?|reinforcement learning|classifiers?|datasets?|model training|ml|ranking|personaliz\w*|forecast\w*|unlearning|gaussian splatting|3d reconstruction|benchmarks?)\b/i,
  ],
  [
    "distributed-systems",
    /\b(distributed|consensus|raft|paxos|replicat\w*|kafka|stream(ing)? (processing|platform)|microservices?|clusters?|shard\w*|partition\w*|queues?|event[- ]driven|consistency|multi-region|real-time)\b/i,
  ],
  [
    "databases",
    /\b(databases?|postgres\w*|mysql|sqlite|sql|quer(y|ies)|index(es|ing)?|storage engine|lsm|warehouse|lakehouse|duckdb|olap|oltp|schema|transactions?|vitess|cassandra|redis|caching|cache)\b/i,
  ],
  [
    "systems",
    /\b(kernel|linux|compilers?|rust|c\+\+|golang|performance|latency|cpus?|gpus?|memory|wasm|webassembly|runtime|jit|ebpf|io_uring|garbage collect\w*|concurrency|threads?|virtual machines?|firecracker|hardware|operating systems?)\b/i,
  ],
  [
    "frontend",
    /\b(css|react|javascript|typescript|browsers?|frontend|front-end|ui|ux|design systems?|animations?|accessib\w*|figma|web vitals|html|next\.js|interfaces?|chrome|safari|mobile app|ios|android)\b/i,
  ],
  [
    "security",
    /\b(security|vulnerab\w*|exploits?|cve-?\d*|attacks?|cryptograph\w*|crypto|tls|authenticat\w*|authoriz\w*|malware|zero-day|fuzz\w*|privacy|supply[- ]chain|phishing|encryption|post-quantum|sandbox\w*|ddos|bots?)\b/i,
  ],
  [
    "reliability",
    /\b(outages?|incidents?|postmortems?|post-mortems?|kubernetes|k8s|observability|monitoring|sre|reliability|deploy\w*|infrastructure|on-call|network(ing)?|cdn|dns|bgp|load balanc\w*|availability|resilien\w*|ci\/cd|terraform|cloud|data ?cent(er|re)s?|scal(e|ing))\b/i,
  ],
  [
    "craft",
    /\b(architecture|engineering culture|management|managers?|careers?|code review|testing|tests|refactor\w*|technical debt|api design|apis?|strategy|teams?|developer experience|productivity|leadership|hiring|software design|open source)\b/i,
  ],
];

const GLOBAL_RULES = FIELD_RULES.map(([f, re]) => [f, new RegExp(re.source, "gi")] as const);

function hits(re: RegExp, s: string) {
  re.lastIndex = 0;
  return new Set((s.match(re) ?? []).map((m) => m.toLowerCase())).size;
}

/**
 * Score each field by distinct keyword hits (title counts triple), plus a
 * prior for what the source usually covers. arXiv categories are
 * authoritative, so they get a strong prior.
 */
function classify(title: string, summary: string, source: Source): FieldId[] {
  const prior = source.kind === "papers" ? 4 : 0.75;
  const scored = GLOBAL_RULES.map(([f, re]) => {
    const raw = hits(re, title) * 3 + hits(re, summary);
    const bonus = source.fields.includes(f) ? prior : 0;
    return { f, raw, score: raw + (raw > 0 || source.kind === "papers" ? bonus : 0) };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  if (!scored.length) return source.fields.slice(0, 1);
  const top = scored[0].score;
  return scored
    .filter((x, i) => i === 0 || (x.raw > 0 && x.score >= top * 0.5))
    .slice(0, 2)
    .map((x) => x.f);
}

function goalsFor(fields: FieldId[]): GoalId[] {
  return Array.from(new Set(fields.flatMap((f) => FIELD_GOALS[f])));
}

/* ───────────────────────── Text helpers ───────────────────────── */

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
};

function decode(s: string) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

function plain(input: unknown, max = 260): string {
  const raw = text(input);
  const s = decode(
    raw
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/<[^>]+>/g, " ") // entities that decoded into tags
    .replace(/\s+/g, " ")
    .trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,.;:\s]+$/, "") + "…";
}

function text(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number") return String(v);
  if (Array.isArray(v)) return text(v[0]);
  if (typeof v === "object") {
    const o = v as Record<string, unknown>;
    return text(o["#text"] ?? o["__cdata"] ?? "");
  }
  return "";
}

function arr<T>(v: T | T[] | undefined): T[] {
  return v == null ? [] : Array.isArray(v) ? v : [v];
}

function atomLink(links: unknown): string {
  const all = arr(links as Record<string, string> | Record<string, string>[]);
  const alt = all.find((l) => typeof l === "object" && (!l["@_rel"] || l["@_rel"] === "alternate"));
  const any = alt ?? all[0];
  if (!any) return "";
  if (typeof any === "string") return any;
  return any["@_href"] ?? "";
}

/* ───────────────────────── Parsing ───────────────────────── */

type Raw = { title: string; url: string; date: string; summary: string; upvotes?: number };

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  cdataPropName: "__cdata",
  processEntities: false,
  htmlEntities: false,
});

function parseXml(xml: string, source: Source): Raw[] {
  const doc = parser.parse(xml);
  // RSS 2.0
  const channel = doc?.rss?.channel ?? doc?.["rdf:RDF"];
  if (channel) {
    const items = arr(channel.item ?? doc?.["rdf:RDF"]?.item);
    return items
      .filter((it: Record<string, unknown>) => {
        if (source.feedType !== "arxiv") return true;
        return text(it["arxiv:announce_type"]).trim() === "new";
      })
      .map((it: Record<string, unknown>) => {
        let summary = text(it.description) || text(it["content:encoded"]);
        if (source.feedType === "arxiv") summary = summary.replace(/^[\s\S]*?Abstract:\s*/i, "");
        return {
          title: plain(it.title, 220),
          url: text(it.link).trim() || text(it.guid).trim(),
          date: text(it.pubDate) || text(it["dc:date"]),
          summary: plain(summary),
        };
      });
  }
  // Atom
  const feed = doc?.feed;
  if (feed) {
    return arr(feed.entry).map((e: Record<string, unknown>) => ({
      title: plain(e.title, 220),
      url: atomLink(e.link),
      date: text(e.published) || text(e.updated),
      summary: plain(text(e.summary) || text(e.content)),
    }));
  }
  return [];
}

type HFPaper = {
  paper: {
    id: string;
    title: string;
    summary?: string;
    ai_summary?: string;
    upvotes?: number;
    publishedAt?: string;
  };
  publishedAt?: string;
};

function parseHF(json: HFPaper[]): Raw[] {
  return json.map((p) => ({
    title: plain(p.paper.title, 220),
    url: `https://huggingface.co/papers/${p.paper.id}`,
    date: p.publishedAt ?? p.paper.publishedAt ?? "",
    summary: plain(p.paper.ai_summary || p.paper.summary || ""),
    upvotes: p.paper.upvotes ?? 0,
  }));
}

/* ───────────────────────── Fetching ───────────────────────── */

async function fetchSource(source: Source, now: number): Promise<FeedItem[]> {
  const res = await fetch(source.feed, {
    headers: {
      "user-agent": UA,
      accept:
        source.feedType === "hf-daily"
          ? "application/json"
          : "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
    },
    signal: AbortSignal.timeout(9000),
  });
  if (!res.ok) throw new Error(`${source.id}: HTTP ${res.status}`);

  let raws: Raw[] =
    source.feedType === "hf-daily"
      ? parseHF((await res.json()) as HFPaper[])
      : parseXml(await res.text(), source);

  const cutoff = now - MAX_AGE_DAYS * 86_400_000;
  raws = raws.filter((r) => {
    if (!r.title || !r.url) return false;
    const t = Date.parse(r.date);
    return Number.isFinite(t) && t >= cutoff && t <= now + 86_400_000;
  });

  if (source.feedType === "hf-daily") {
    raws.sort((a, b) => (b.upvotes ?? 0) - (a.upvotes ?? 0));
  } else {
    raws.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  }

  const out: FeedItem[] = [];
  for (const r of raws) {
    const haystack = `${r.title} ${r.summary}`;
    if (source.strict && !FIELD_RULES.some(([, re]) => re.test(haystack))) continue;
    const fields = classify(r.title, r.summary, source);
    out.push({
      id: `${source.id}:${r.url}`,
      title: r.title,
      url: r.url,
      sourceId: source.id,
      sourceName: source.name,
      sourceKind: source.kind,
      date: new Date(Date.parse(r.date)).toISOString(),
      summary: r.summary,
      fields,
      goals: goalsFor(fields),
      level: source.level,
      type: source.kind === "papers" ? "paper" : "blog",
      upvotes: r.upvotes,
    });
    if (out.length >= (source.take ?? DEFAULT_TAKE)) break;
  }
  return out;
}

/**
 * Pulls every source in parallel. Cached for an hour and shared by all
 * visitors; a slow or broken feed never takes the page down.
 */
export async function getLatest(): Promise<Feed> {
  "use cache";
  cacheLife("hours");
  cacheTag("latest");

  const now = Date.now();
  const results = await Promise.allSettled(SOURCES.map((s) => fetchSource(s, now)));

  const seen = new Set<string>();
  const items: FeedItem[] = [];
  let ok = 0;
  for (const r of results) {
    if (r.status !== "fulfilled") continue;
    ok++;
    for (const it of r.value) {
      const key = it.url.replace(/[?#].*$/, "").replace(/\/$/, "");
      if (seen.has(key)) continue;
      seen.add(key);
      items.push(it);
    }
  }
  items.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

  return {
    items,
    fetchedAt: new Date(now).toISOString(),
    okSources: ok,
    totalSources: SOURCES.length,
  };
}

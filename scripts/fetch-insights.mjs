#!/usr/bin/env node
/**
 * fetch-insights.mjs — 광림건축사사무소 「Insights · Architecture & AI」 수집기
 *
 * 유료 API 키 없이 공개 RSS/Atom 피드만 읽어 `src/data/insights.json` 을 갱신한다.
 * - Node 22 내장 fetch 사용 (추가 의존성 0개, 유지비 0원)
 * - 기사 전문은 저장하지 않는다: 제목 · 발행일 · 매체명 · 짧은 발췌(≤ 180자) · 원문 URL · 태그만 보관
 * - GitHub Actions(.github/workflows/deploy-and-sync.yml)에서 매일 자동 실행
 *
 * 사용법:
 *   node scripts/fetch-insights.mjs
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_FILE = resolve(__dirname, "../src/data/insights.json");

const UA =
  "Mozilla/5.0 (compatible; KwanglimArchitectsInsights/1.0; +https://github.com/ohjunchul/kwanglim-homepage)";
const FETCH_TIMEOUT_MS = 25_000;
const TOTAL_LIMIT = 24;
const EXCERPT_LIMIT = 180;

/** 공개 피드 목록 — 2026-12-18 실제 응답 확인 완료 */
const FEEDS = [
  {
    id: "archdaily",
    name: "ArchDaily",
    url: "https://www.archdaily.com/rss",
    perFeed: 6,
  },
  {
    id: "dezeen",
    name: "Dezeen",
    url: "https://www.dezeen.com/feed/",
    perFeed: 6,
  },
  {
    id: "rhino",
    name: "McNeel · Rhino Blog",
    url: "https://blog.rhino3d.com/feeds/posts/default",
    perFeed: 6,
  },
  {
    id: "aecmag",
    name: "AEC Magazine",
    url: "https://aecmag.com/feed/",
    perFeed: 6,
  },
  {
    id: "designboom",
    name: "designboom",
    url: "https://www.designboom.com/feed/",
    perFeed: 6,
  },
];

/** 키워드 → 태그 규칙 (앞쪽 규칙이 우선, 기사당 최대 3개) */
const TAG_RULES = [
  {
    tag: "AI",
    re: /\b(?:AI|A\.I\.|artificial intelligence|machine learning|deep learning|generative|LLM|large language model|ChatGPT|OpenAI|Anthropic|Gemini|Copilot|neural network|diffusion|agentic)\b/i,
  },
  {
    tag: "Rhino · Grasshopper",
    re: /\b(?:Rhino(?:ceros)?|Grasshopper|McNeel|computational design|parametric(?: design)?|NURBS|SubD)\b/i,
  },
  {
    tag: "BIM",
    re: /\b(?:BIM|building information model\w*|digital twin|IFC|Revit|ArchiCAD|Speckle|openBIM|Solibri|Navisworks)\b/i,
  },
  {
    tag: "Technology",
    re: /\b(?:technology|software|plugin|automation|algorithm|robotics?|3D[- ]print\w*|VR\b|AR\b|digital|data|drone|laser scan\w*|MEP|modular|workstation|hardware|GPU|CAD|workflow)\b/i,
  },
  {
    tag: "Sustainability",
    re: /\b(?:sustainab\w*|carbon|climate|timber|mass timber|passive|net[- ]zero|carbon[- ]neutral|renewable|energy|solar|photovoltaic|circular|adaptive reuse|biodivers\w*)\b/i,
  },
  {
    tag: "Housing",
    re: /\b(?:housing|houses?|homes?|residen\w*|apartment|dwelling|multi[- ]family)\b/i,
  },
  {
    tag: "Practice",
    re: /\b(?:competition|awards?|prize|exhibition|interview|opinion|debate|biennale|festival|lecture|studio|practice)\b/i,
  },
];

/* ------------------------------------------------------------------ */
/* XML helpers (의존성 없는 최소 파서)                                 */
/* ------------------------------------------------------------------ */

function decodeEntities(input) {
  return input
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => safeChar(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => safeChar(parseInt(dec, 10)))
    .replace(/&nbsp;/gi, " ")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function safeChar(code) {
  try {
    return Number.isFinite(code) ? String.fromCodePoint(code) : "";
  } catch {
    return "";
  }
}

function unwrapCdata(s) {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
}

function getTag(block, names) {
  for (const name of names) {
    const re = new RegExp(
      `<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`,
      "i",
    );
    const m = block.match(re);
    if (m && m[1].trim()) return m[1].trim();
  }
  return "";
}

function getLink(block) {
  // RSS: <link>https://…</link>
  const rss = getTag(block, ["link"]);
  if (rss) {
    const clean = unwrapCdata(rss).trim();
    if (/^https?:\/\//i.test(clean)) return clean;
  }
  // Atom: <link rel="alternate" href="…"/> — rel 없는 link 우선
  const links = [...block.matchAll(/<link\b([^>]*?)\/?>/gi)].map((m) => m[1]);
  const parsed = links
    .map((attrs) => ({
      href: (attrs.match(/href\s*=\s*['"]([^'"]+)['"]/i) || [])[1] || "",
      rel: (attrs.match(/rel\s*=\s*['"]([^'"]+)['"]/i) || [])[1] || "alternate",
    }))
    .filter((l) => l.href);
  const alternate = parsed.find((l) => l.rel === "alternate");
  return alternate?.href || parsed[0]?.href || "";
}

function getCategories(block) {
  const cats = [];
  const re = /<category\b([^>]*)>([\s\S]*?)<\/category>|<category\b([^>]*?)\/?>/gi;
  let m;
  while ((m = re.exec(block))) {
    if (m[2]) {
      cats.push(decodeEntities(unwrapCdata(m[2])).trim());
    } else if (m[3]) {
      const term = (m[3].match(/term\s*=\s*['"]([^'"]+)['"]/i) || [])[1];
      if (term) cats.push(decodeEntities(term).trim());
    }
  }
  return cats.filter(Boolean);
}

/* ------------------------------------------------------------------ */
/* 텍스트 정리                                                          */
/* ------------------------------------------------------------------ */

function htmlToText(html) {
  // RSS CDATA 는 HTML 그대로, Atom type="html" 은 엔티티로 한 번 더 감싸여 있다.
  // → 먼저 풀어서 실제 HTML 로 만든 뒤 태그를 지운다.
  const raw = decodeEntities(unwrapCdata(html));
  return decodeEntities(
    raw
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<figure[\s\S]*?<\/figure>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:!?])/g, "$1")
    .trim();
}

function cleanExcerpt(text) {
  let t = text
    // 매체가 자동으로 덧붙이는 안내 문장 제거
    .replace(/\s*The post\b[\s\S]*?appeared first on[\s\S]*$/i, "")
    .replace(/\s*Continue reading[\s\S]*$/i, "")
    .replace(/\s*Read more[\s\S]*$/i, "")
    .replace(/\s*The post\s+.*$/i, "")
    .replace(/\[…\]|\[\.\.\.\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (t.length <= EXCERPT_LIMIT) return t;
  const cut = t.slice(0, EXCERPT_LIMIT);
  const lastSpace = cut.lastIndexOf(" ");
  const base = lastSpace > EXCERPT_LIMIT * 0.6 ? cut.slice(0, lastSpace) : cut;
  return base.replace(/[,.;:\s]+$/, "") + "…";
}

function parseDate(raw) {
  if (!raw) return null;
  const cleaned = decodeEntities(unwrapCdata(raw)).trim();
  const d = new Date(cleaned);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

function tagFor(item) {
  const haystack = `${item.title} ${item.excerpt} ${item.categories.join(" ")}`;
  const tags = [];
  for (const rule of TAG_RULES) {
    if (tags.length >= 3) break;
    if (rule.re.test(haystack)) tags.push(rule.tag);
  }
  return tags.length ? tags : ["Architecture"];
}

function shortId(url) {
  return createHash("sha1").update(url).digest("hex").slice(0, 12);
}

/* ------------------------------------------------------------------ */
/* 피드 수집                                                            */
/* ------------------------------------------------------------------ */

async function fetchText(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": UA,
      Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*",
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.text();
}

function splitItems(xml) {
  const items = [...xml.matchAll(/<item\b[^>]*>[\s\S]*?<\/item>/gi)].map((m) => m[0]);
  if (items.length) return items;
  return [...xml.matchAll(/<entry\b[^>]*>[\s\S]*?<\/entry>/gi)].map((m) => m[0]);
}

function parseFeed(feed, xml) {
  const blocks = splitItems(xml);
  const out = [];
  for (const block of blocks) {
    const titleRaw = getTag(block, ["title"]);
    const linkRaw = getLink(block);
    const dateRaw = getTag(block, ["pubDate", "published", "updated", "dc:date"]);
    const descRaw = getTag(block, ["description", "summary", "content:encoded", "content"]);

    const title = htmlToText(titleRaw);
    const url = decodeEntities(unwrapCdata(linkRaw)).trim();
    const publishedAt = parseDate(dateRaw);
    if (!title || !url || !/^https?:\/\//i.test(url) || !publishedAt) continue;

    const excerpt = cleanExcerpt(htmlToText(descRaw));
    if (!excerpt) continue;

    out.push({
      id: `${feed.id}-${shortId(url)}`,
      title,
      source: feed.name,
      sourceUrl: feed.url,
      url,
      publishedAt,
      excerpt,
      tags: [],
      categories: getCategories(block),
    });
  }

  // 피드 하나에서 최신 perFeed개만 후보로 남긴다
  out.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return out.slice(0, feed.perFeed).map((item) => {
    const { categories, ...rest } = item;
    return { ...rest, tags: tagFor(item) };
  });
}

async function main() {
  const settled = await Promise.allSettled(
    FEEDS.map(async (feed) => {
      const xml = await fetchText(feed.url);
      return { feed, items: parseFeed(feed, xml) };
    }),
  );

  const collected = [];
  const sourceReport = [];
  settled.forEach((result, i) => {
    const feed = FEEDS[i];
    if (result.status === "fulfilled") {
      collected.push(...result.value.items);
      sourceReport.push({
        id: feed.id,
        name: feed.name,
        url: feed.url,
        ok: true,
        count: result.value.items.length,
      });
    } else {
      const reason = result.reason instanceof Error ? result.reason.message : String(result.reason);
      console.warn(`[warn] ${feed.name}: ${reason}`);
      sourceReport.push({
        id: feed.id,
        name: feed.name,
        url: feed.url,
        ok: false,
        count: 0,
        error: reason,
      });
    }
  });

  if (collected.length === 0) {
    console.error("[error] 모든 피드 수집 실패 — 기존 insights.json 을 유지합니다.");
    process.exitCode = 1;
    return;
  }

  // URL 중복 제거 → 최신순 → 전체 상한
  const seen = new Set();
  const items = collected
    .filter((item) => {
      const key = item.url.replace(/[?#].*$/, "").replace(/\/+$/, "").toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, TOTAL_LIMIT);

  const payload = {
    generatedAt: new Date().toISOString(),
    notice:
      "제목·발행일·매체명·짧은 발췌·원문 링크만 공개 피드에서 수집합니다. 기사 전문은 저장하거나 복제하지 않습니다.",
    sources: sourceReport.map(({ id, name, url, ok, count }) => ({ id, name, url, ok, count })),
    items,
  };

  await mkdir(dirname(OUT_FILE), { recursive: true });
  const previous = await readFile(OUT_FILE, "utf8").catch(() => "");
  const next = JSON.stringify(payload, null, 2) + "\n";

  // generatedAt 제외하고 내용이 같으면 그대로 둔다 (불필요한 커밋 방지)
  let unchanged = false;
  if (previous) {
    try {
      const prev = JSON.parse(previous);
      const strip = (o) => JSON.stringify({ ...o, generatedAt: "" });
      unchanged = strip(prev) === strip(payload);
    } catch {
      unchanged = false;
    }
  }

  if (unchanged) {
    console.log(`[ok] 변경 없음 — ${items.length}개 기사 (${OUT_FILE})`);
  } else {
    await writeFile(OUT_FILE, next, "utf8");
    console.log(`[ok] ${items.length}개 기사 저장 — ${OUT_FILE}`);
  }
  for (const s of sourceReport) {
    console.log(`  - ${s.name}: ${s.ok ? `${s.count}건` : `실패 (${s.error})`}`);
  }
}

main().catch((err) => {
  console.error("[error]", err);
  process.exitCode = 1;
});

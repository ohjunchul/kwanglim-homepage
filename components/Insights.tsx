"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import insightsData from "@/src/data/insights.json";
import seminarData from "@/src/data/seminar-notes.json";
import { initReveal } from "./motion-utils";

type InsightItem = {
  id: string;
  title: string;
  source: string;
  sourceUrl: string;
  url: string;
  publishedAt: string;
  excerpt: string;
  tags: string[];
};

type SeminarNote = {
  id: string;
  publication: string;
  title: string;
  date: string;
  status: string;
  statusLabel?: string;
  summary: string;
  takeaways: string[];
  tags: string[];
  sourceUrl: string;
  sourceNote?: string;
};

const items = insightsData.items as InsightItem[];
const sources = insightsData.sources as {
  id: string;
  name: string;
  url: string;
  ok: boolean;
  count: number;
}[];
const generatedAt = insightsData.generatedAt;

const seminarNotes = seminarData.notes as SeminarNote[];
const seminarNotice = seminarData.notice;

const STEP = 9;

const pad2 = (n: number) => ("0" + n).slice(-2);

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

function formatDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  // 서버 빌드(UTC)와 브라우저(KST)가 같은 날짜를 그리도록 KST(UTC+9) 기준으로 고정한다
  const kst = new Date(d.getTime() + 9 * 3600 * 1000);
  const y = kst.getUTCFullYear();
  const m = ("0" + (kst.getUTCMonth() + 1)).slice(-2);
  const day = ("0" + kst.getUTCDate()).slice(-2);
  return `${y}.${m}.${day}`;
}

function formatGenerated(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const kst = new Date(d.getTime() + 9 * 3600 * 1000);
  const y = kst.getUTCFullYear();
  const m = ("0" + (kst.getUTCMonth() + 1)).slice(-2);
  const day = ("0" + kst.getUTCDate()).slice(-2);
  const h = ("0" + kst.getUTCHours()).slice(-2);
  const min = ("0" + kst.getUTCMinutes()).slice(-2);
  return `${y}.${m}.${day} ${h}:${min} KST`;
}

export default function Insights() {
  const [tag, setTag] = useState("all");
  const [shown, setShown] = useState(STEP);

  useEffect(() => {
    const clean = initReveal();
    return () => clean();
  }, [tag, shown]);

  const tagList = useMemo(() => {
    const count = new Map<string, number>();
    for (const it of items) {
      for (const t of it.tags) count.set(t, (count.get(t) ?? 0) + 1);
    }
    return [...count.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 8);
  }, []);

  const topTags = useMemo(() => new Set(tagList.map(([t]) => t)), [tagList]);

  const filtered = useMemo(
    () => (tag === "all" ? items : items.filter((it) => it.tags.includes(tag))),
    [tag],
  );

  const visible = filtered.slice(0, shown);
  const filterLabel = tag === "all" ? "All insights" : tag;

  return (
    <section className="section insights" id="insights">
      <div className="wrap">
        <div className="sec-head">
          <div className="sec-head-top" data-reveal>
            <span>06 — Insights &amp; Seminar Notes</span>
            <span>{pad2(items.length)} Articles</span>
          </div>
          <div className="sec-head-main">
            <h2 className="sec-display" data-reveal>
              Architecture <em>&amp; AI</em>
            </h2>
            <p className="sec-note" data-reveal style={delay(120)}>
              공개 매체의 최신 건축·기술 기사를 매일 자동으로 모아, 원문 링크와 함께 싣습니다.
            </p>
          </div>
        </div>

        <p className="ins-sub" data-reveal>
          ArchDaily · Dezeen · McNeel Rhino Blog · AEC Magazine · designboom의 공개 RSS를 GitHub
          Actions가 하루 한 번 수집합니다. 기사 전문은 복제하지 않으며, 유료 매체의 세미나 요약
          노트는 원문 대신 사무소의 정리만 이 자리에 게시합니다.
        </p>

        <div className="ins-filters" role="tablist" aria-label="인사이트 태그로 거르기" data-reveal>
          <button
            className={"ins-filter" + (tag === "all" ? " is-on" : "")}
            type="button"
            role="tab"
            aria-selected={tag === "all"}
            onClick={() => {
              setTag("all");
              setShown(STEP);
            }}
          >
            All <span className="ins-count">{pad2(items.length)}</span>
          </button>
          {tagList.map(([t, n]) => (
            <button
              className={"ins-filter" + (tag === t ? " is-on" : "")}
              type="button"
              role="tab"
              aria-selected={tag === t}
              key={t}
              onClick={() => {
                setTag(t);
                setShown(STEP);
              }}
            >
              {t} <span className="ins-count">{pad2(n)}</span>
            </button>
          ))}
        </div>

        <div className="ins-meta">
          <span>{filterLabel}</span>
          <span className="num">{pad2(filtered.length)}</span>
        </div>

        {filtered.length > 0 ? (
          <>
            <div className="ins-grid">
              {visible.map((it, i) => (
                <article
                  className="ins-card"
                  key={it.id}
                  data-reveal
                  style={delay((i % STEP) * 45)}
                >
                  <div className="ins-card-top">
                    <span className="ins-badge">{it.source}</span>
                    <time className="ins-date" dateTime={it.publishedAt}>
                      {formatDate(it.publishedAt)}
                    </time>
                  </div>
                  <h3 className="ins-card-title">
                    <a href={it.url} target="_blank" rel="noopener noreferrer">
                      {it.title}
                    </a>
                  </h3>
                  <p className="ins-card-ex">{it.excerpt}</p>
                  <div className="ins-card-foot">
                    {it.tags.map((t) =>
                      topTags.has(t) ? (
                        <button
                          type="button"
                          className="tag tag-btn"
                          key={t}
                          onClick={() => {
                            setTag(t);
                            setShown(STEP);
                          }}
                        >
                          {t}
                        </button>
                      ) : (
                        <span className="tag" key={t}>
                          {t}
                        </span>
                      ),
                    )}
                  </div>
                </article>
              ))}
            </div>
            <div className="ins-more-row">
              {shown < filtered.length ? (
                <button
                  className="ins-more"
                  type="button"
                  onClick={() => setShown((s) => s + STEP)}
                >
                  More insights <span aria-hidden="true">+</span> {filtered.length - shown}
                </button>
              ) : (
                <span className="ins-more-note">
                  {pad2(filtered.length)} of {pad2(filtered.length)} articles shown
                </span>
              )}
            </div>
          </>
        ) : (
          <p className="empty">선택한 태그의 기사가 없습니다.</p>
        )}
      </div>

      <div className="wrap ins-seminar-wrap">
        <div className="ins-subhead">
          <span className="overline" data-reveal>
            Seminar Notes
          </span>
          <h3 className="ins-seminar-title" data-reveal>
            세미나 <em>노트</em>
          </h3>
          <p className="ins-seminar-lead" data-reveal>
            유료 매체와 세미나에서 읽은 내용을 정리한 노트입니다. 원문은 옮기지 않고, 요약과
            사무소의 코멘트만 남깁니다.
          </p>
        </div>

        <div className="notes-grid">
          {seminarNotes.map((n, i) => (
            <article
              className={"note-card" + (n.status === "upcoming" ? " is-upcoming" : "")}
              key={n.id}
              data-reveal
              style={delay(i * 110)}
            >
              <div className="note-top">
                <span className="note-pub">{n.publication}</span>
                <span className="note-date">{n.date}</span>
              </div>
              <h4 className="note-title">{n.title}</h4>
              {n.summary ? <p className="note-summary">{n.summary}</p> : null}
              {n.takeaways.length > 0 ? (
                <ul className="note-takeaways">
                  {n.takeaways.map((t, j) => (
                    <li key={t}>
                      <span>{pad2(j + 1)}</span>
                      {t}
                    </li>
                  ))}
                </ul>
              ) : n.status === "upcoming" ? (
                <p className="note-summary">
                  세미나 요약 노트를 정리하고 있습니다. 원문 인용 없이 요약만 게시합니다.
                </p>
              ) : null}
              <div className="tags">
                {n.tags.map((t) => (
                  <span className="tag" key={t}>
                    {t}
                  </span>
                ))}
              </div>
              {n.sourceNote ? <p className="note-source">{n.sourceNote}</p> : null}
            </article>
          ))}
        </div>
        <p className="ins-notice">{seminarNotice}</p>
      </div>

      <div className="wrap">
        <div className="ins-foot">
          <span>
            Sources —{" "}
            {sources.map((s, i) => (
              <span key={s.id}>
                {i > 0 ? " · " : ""}
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.name}
                </a>
              </span>
            ))}
          </span>
          <span>Updated {formatGenerated(generatedAt)} · GitHub Actions</span>
        </div>
      </div>
    </section>
  );
}

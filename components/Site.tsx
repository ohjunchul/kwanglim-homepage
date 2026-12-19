"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Insights from "./Insights";
import MoteField from "./MoteField";
import { initReveal } from "./motion-utils";
import {
  asset,
  byId,
  contact,
  disciplines,
  fields,
  heroImage,
  lab,
  labImage,
  menu,
  practice,
  processSteps,
  projects,
  statuses,
  type Project,
} from "@/data/site";

const CHEV = (
  <svg className="filter-chev" viewBox="0 0 9 6" aria-hidden="true">
    <path d="M0 0.6 L4.5 5 L9 0.6" fill="none" stroke="currentColor" strokeWidth="1" />
  </svg>
);

const X_ICON = (
  <svg viewBox="0 0 11 11" aria-hidden="true">
    <path d="M1 1 L10 10 M10 1 L1 10" fill="none" stroke="currentColor" strokeWidth="1" />
  </svg>
);

const pad2 = (n: number) => ("0" + n).slice(-2);

const capabilities: [string, string, string][] = [
  ["Design", "설계 · 인허가 · 감리", "계획설계부터 사용승인까지 사무소에서 직접 수행합니다."],
  ["Technology", "Rhino 9 · Grasshopper · BIM", "형태와 규칙을 모델에서 먼저 검토합니다."],
  ["Place", "Jeju — 제주", "제주시와 서귀포시의 대지 조건과 조례를 먼저 읽습니다."],
];

const facts: [string, string][] = [
  ["05", "Selected works"],
  ["05", "Disciplines"],
  ["03", "Seminar notes"],
  ["1134", "Registration no."],
];

const tools = [
  "Rhino 9",
  "Grasshopper",
  "BIM Modeling",
  "Computational Design",
  "Structural & Code Review",
  "AI Workflow",
];

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export default function Site() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [openDisc, setOpenDisc] = useState<number | null>(0);
  const [fDisc, setFDisc] = useState("all");
  const [fStatus, setFStatus] = useState("all");
  const [modalId, setModalId] = useState<string | null>(null);

  const openerRef = useRef<HTMLElement | null>(null);

  /* ---------- reveal (IntersectionObserver) ---------- */
  useEffect(() => {
    let clean = initReveal();
    return () => clean();
  }, []);

  /* 필터로 목록이 바뀌면 새 카드/장면을 다시 관찰한다 */
  useEffect(() => {
    const clean = initReveal();
    return () => clean();
  }, [fDisc, fStatus]);

  /* ---------- scroll: hero 진행률(--hp), 장면 진행률(--sp), 상단 메뉴 노출 ---------- */
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight || 1;
      const hero = document.getElementById("top");
      if (hero) {
        const hp = Math.min(1, Math.max(0, window.scrollY / Math.max(1, hero.offsetHeight)));
        hero.style.setProperty("--hp", hp.toFixed(4));
        setPastHero(window.scrollY > hero.offsetHeight * 0.72);
      }
      document.querySelectorAll<HTMLElement>("[data-scene]").forEach((el) => {
        const r = el.getBoundingClientRect();
        const sp = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
        el.style.setProperty("--sp", sp.toFixed(4));
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* ---------- 레이어 패럴랙스 (히어로·마지막 장면): 마우스 추적 + 드래그(놓으면 제자리) ---------- */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-drag]"));
    type S = {
      el: HTMLElement;
      tx: number;
      ty: number;
      cx: number;
      cy: number;
      drag: boolean;
      lx: number;
      ly: number;
      dx: number;
      dy: number;
    };
    const states: S[] = els.map((el) => ({
      el,
      tx: 0,
      ty: 0,
      cx: 0,
      cy: 0,
      drag: false,
      lx: 0,
      ly: 0,
      dx: 0,
      dy: 0,
    }));
    let raf = 0;
    const tick = () => {
      let active = false;
      for (const s of states) {
        const gx = Math.max(-1.6, Math.min(1.6, s.tx + s.dx));
        const gy = Math.max(-1.2, Math.min(1.2, s.ty + s.dy));
        s.cx += (gx - s.cx) * 0.075;
        s.cy += (gy - s.cy) * 0.075;
        if (Math.abs(gx - s.cx) + Math.abs(gy - s.cy) > 0.0015) active = true;
        s.el.style.setProperty("--mx", s.cx.toFixed(4));
        s.el.style.setProperty("--my", s.cy.toFixed(4));
      }
      raf = active ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const offs: (() => void)[] = [];
    states.forEach((s) => {
      const onMove = (e: PointerEvent) => {
        const r = s.el.getBoundingClientRect();
        if (s.drag) {
          s.dx = Math.max(-1.5, s.dx + ((e.clientX - s.lx) / Math.max(1, r.width)) * 5);
          s.dy = Math.max(-1.1, s.dy + ((e.clientY - s.ly) / Math.max(1, r.height)) * 3.5);
          s.lx = e.clientX;
          s.ly = e.clientY;
          kick();
          return;
        }
        if (e.pointerType === "touch") return;
        s.tx = (e.clientX / window.innerWidth - 0.5) * 2;
        s.ty = (e.clientY / window.innerHeight - 0.5) * 2;
        kick();
      };
      const onDown = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const t = e.target as HTMLElement | null;
        if (t && t.closest("a,button")) return;
        s.drag = true;
        s.lx = e.clientX;
        s.ly = e.clientY;
      };
      const onUp = () => {
        if (!s.drag) return;
        s.drag = false;
        s.dx = 0;
        s.dy = 0;
        kick();
      };
      const onLeave = () => {
        s.tx = 0;
        s.ty = 0;
        kick();
      };
      s.el.addEventListener("pointermove", onMove);
      s.el.addEventListener("pointerdown", onDown);
      window.addEventListener("pointerup", onUp);
      s.el.addEventListener("pointerleave", onLeave);
      offs.push(() => {
        s.el.removeEventListener("pointermove", onMove);
        s.el.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointerup", onUp);
        s.el.removeEventListener("pointerleave", onLeave);
      });
    });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      offs.forEach((o) => o());
    };
  }, []);

  /* ---------- body lock ---------- */
  useEffect(() => {
    document.body.classList.toggle("is-locked", menuOpen || modalId !== null);
  }, [menuOpen, modalId]);

  /* ---------- escape ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (modalId) {
        setModalId(null);
        openerRef.current?.focus();
      } else if (menuOpen) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen, modalId]);

  /* ---------- filters ---------- */
  const visible = useMemo(
    () =>
      projects.filter(
        (p) =>
          (fDisc === "all" || p.disc.includes(fDisc)) &&
          (fStatus === "all" || p.status === fStatus),
      ),
    [fDisc, fStatus],
  );

  const filterLabel = useMemo(() => {
    const parts: string[] = [];
    if (fDisc !== "all") parts.push(fields.find(([v]) => v === fDisc)?.[1] ?? "");
    if (fStatus !== "all") parts.push(fStatus);
    return parts.length ? parts.join(" · ") : "All projects";
  }, [fDisc, fStatus]);

  /* ---------- modal helpers ---------- */
  const modalProject: Project | null = modalId ? byId(modalId) : null;
  const modalIndex = modalProject ? projects.findIndex((p) => p.id === modalProject.id) : -1;

  const openModal = (id: string, from: HTMLElement | null) => {
    openerRef.current = from;
    setModalId(id);
    requestAnimationFrame(() => {
      (document.querySelector("[data-close]") as HTMLElement | null)?.focus();
    });
  };

  const closeModal = () => {
    setModalId(null);
    openerRef.current?.focus();
  };

  const stepModal = (step: number) => {
    if (modalIndex < 0) return;
    const next = (modalIndex + step + projects.length) % projects.length;
    setModalId(projects[next].id);
    const panel = document.querySelector(".drawer-panel");
    if (panel) panel.scrollTop = 0;
  };

  const regNo = "제주특별자치도-건축사 사무소-1134";

  return (
    <>
      <MoteField />

      {/* ---------- FIXED HEAD — 첫 화면을 지나면 나타난다 (SUMMIT nav) ---------- */}
      <header className={"site-head" + (pastHero ? " is-on" : "")} id="head">
        <div className="bar wrap">
          <a className="wordmark" href="#top" aria-label="광림건축사사무소 — 맨 위로">
            <span className="wordmark-en">Kwanglim</span>
            <span className="wordmark-ko">광림건축사사무소</span>
          </a>
          <nav className="bar-nav" aria-label="섹션 바로가기">
            {menu.map(([href, en]) => (
              <a key={href} href={href}>
                {en}
              </a>
            ))}
          </nav>
          <button
            className="menu-btn"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="menu"
            onClick={() => setMenuOpen(true)}
          >
            <span>Menu</span>
            <span className="menu-ico" aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
      </header>

      {/* ---------- MENU OVERLAY ---------- */}
      <div
        className={"menu" + (menuOpen ? " is-open" : "")}
        id="menu"
        role="dialog"
        aria-modal="true"
        aria-label="메뉴"
        aria-hidden={!menuOpen}
      >
        <div className="menu-head">
          <span className="wordmark">
            <span className="wordmark-en">Kwanglim</span>
            <span className="wordmark-ko">광림건축사사무소</span>
          </span>
          <button className="close-btn" type="button" onClick={() => setMenuOpen(false)}>
            Close {X_ICON}
          </button>
        </div>
        <div className="menu-body">
          <nav className="menu-list" aria-label="주요 메뉴">
            {menu.map(([href, en, ko], i) => (
              <a
                className="menu-link"
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                style={{ "--i": i } as CSSProperties}
              >
                <span className="menu-idx">{pad2(i + 1)}</span>
                <span className="menu-en">{en}</span>
                <small>{ko}</small>
              </a>
            ))}
          </nav>
          <div className="menu-foot">
            <span className="overline">Kwanglim Architects — Jeju</span>
            <span>{regNo}</span>
            <span>제주특별자치도 제주시 · 서귀포시</span>
            <span>단독주택 · 공동주거 · 근린시설</span>
          </div>
        </div>
      </div>

      <main id="main">
        {/* ---------- HERO SCENE — 레이어 패럴랙스(마우스·드래그), Rise·Fade·Drift ---------- */}
        <section className="hero" id="top" data-drag aria-label="광림건축사사무소">
          <div className="hero-stage" aria-hidden="true">
            <div className="hero-layer hero-layer--bg">
              <div className="hero-drift">
                <img src={asset(heroImage)} alt="" fetchPriority="high" decoding="async" />
              </div>
            </div>
            <div className="hero-layer hero-layer--mist">
              <span className="mist-band mist-band--a" />
              <span className="mist-band mist-band--b" />
            </div>
            <div className="hero-layer hero-layer--glow" />
            <div className="hero-layer hero-layer--shade" />
          </div>

          <div className="hero-inner wrap">
            <div className="hero-top">
              <a className="wordmark hero-fade" style={{ "--ad": "0.2s" } as CSSProperties} href="#top" aria-label="광림건축사사무소">
                <span className="wordmark-en">Kwanglim</span>
                <span className="wordmark-ko">광림건축사사무소</span>
              </a>
              <nav className="bar-nav hero-fade" style={{ "--ad": "0.35s" } as CSSProperties} aria-label="섹션 바로가기">
                {menu.map(([href, en]) => (
                  <a key={href} href={href}>
                    {en}
                  </a>
                ))}
              </nav>
              <button
                className="menu-btn hero-fade"
                style={{ "--ad": "0.5s" } as CSSProperties}
                type="button"
                aria-expanded={menuOpen}
                aria-controls="menu"
                onClick={() => setMenuOpen(true)}
              >
                <span>Menu</span>
                <span className="menu-ico" aria-hidden="true">
                  <i />
                  <i />
                </span>
              </button>
            </div>

            <div className="hero-copy">
              <p className="hero-ko hero-fade" style={{ "--ad": "1.5s" } as CSSProperties}>
                제주에서 대지와 구조,
                <br />
                사람의 삶을 짓다.
              </p>
              <div className="hero-mega-wrap">
                <h1 className="hero-mega">Kwanglim</h1>
              </div>
              <p className="hero-en hero-fade" style={{ "--ad": "1.75s" } as CSSProperties}>
                <em>Architecture of place, structure &amp; life</em>
              </p>
            </div>

            <div className="hero-foot hero-fade" style={{ "--ad": "2s" } as CSSProperties}>
              <ul className="hero-facts">
                <li>
                  <span>01</span>
                  {regNo}
                </li>
                <li>
                  <span>02</span>
                  단독주택 · 공동주거 · 근린시설
                </li>
                <li>
                  <span>03</span>
                  Rhino 9 · Grasshopper · BIM
                </li>
              </ul>
              <a className="hero-scroll" href="#manifesto" aria-label="아래로 스크롤">
                <span>Scroll</span>
                <span className="hero-scroll-line" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* ---------- 01 PRACTICE — Intro + 숫자(SUMMIT intro + facts) ---------- */}
        <section className="section intro" id="manifesto">
          <div className="wrap">
            <span className="overline" data-reveal>
              01 — Practice
            </span>
            <h2 className="intro-h" data-reveal-rise style={delay(60)}>
              대지의 조건을 먼저 읽고,
              <br />
              구조가 허락하는 범위 안에서,
              <br />
              <em>오래 남는 건축</em>을 설계합니다.
            </h2>

            <div className="intro-body">
              <p data-reveal style={delay(60)}>
                광림건축사사무소는 제주시와 서귀포시를 중심으로 단독주택과 공동주거, 근린시설의
                설계·인허가·감리를 직접 수행합니다. 결정의 근거를 도면과 문서에 함께 남깁니다.
              </p>
              <p data-reveal style={delay(160)}>
                도면은 시공을 견디는 문서여야 한다고 생각합니다. 인허가 도서와 실시설계 도면,
                BIM 모델을 같은 기준으로 관리해 현장에서 해석이 갈리지 않도록 합니다.
              </p>
            </div>

            <ul className="facts">
              {facts.map(([n, l], i) => (
                <li key={l} data-reveal style={delay(i * 90)}>
                  <b>{n}</b>
                  <span>{l}</span>
                </li>
              ))}
            </ul>

            <div className="caps">
              {capabilities.map(([k, t, d], i) => (
                <div className="cap" key={k} data-reveal style={delay(i * 110)}>
                  <span className="cap-k">{k}</span>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- 02 SELECTED WORKS — 스크롤 장면(패럴랙스·Grow·Rise) + 필터 + 드로어 ---------- */}
        <section className="section works" id="projects">
          <div className="wrap">
            <div className="sec-head">
              <div className="sec-head-top" data-reveal>
                <span>02 — Selected Works</span>
                <span>{pad2(projects.length)} Projects</span>
              </div>
              <div className="sec-head-main">
                <h2 className="sec-display" data-reveal>
                  Selected <em>Works</em>
                </h2>
                <p className="sec-note" data-reveal style={delay(120)}>
                  다섯 개의 프로젝트. 설계와 인허가, 검토의 기록입니다. 대지와 구조를 읽고 도면으로
                  옮긴 작업을 선별해 실었습니다.
                </p>
              </div>
            </div>

            <div className="works-toolbar" data-reveal>
              <div className="filters" aria-label="프로젝트 거르기">
                <div className="filter">
                  {CHEV}
                  <select
                    aria-label="분야로 거르기"
                    className={fDisc === "all" ? "is-empty" : undefined}
                    value={fDisc}
                    onChange={(e) => setFDisc(e.target.value)}
                  >
                    {fields.map(([v, t]) => (
                      <option value={v} key={v}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="filter">
                  {CHEV}
                  <select
                    aria-label="상태로 거르기"
                    className={fStatus === "all" ? "is-empty" : undefined}
                    value={fStatus}
                    onChange={(e) => setFStatus(e.target.value)}
                  >
                    {statuses.map(([v, t]) => (
                      <option value={v} key={v}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  className="filter-reset"
                  type="button"
                  onClick={() => {
                    setFDisc("all");
                    setFStatus("all");
                  }}
                >
                  Reset all
                </button>
              </div>
              <div className="works-count">
                <b>{filterLabel}</b>
                <span>{pad2(visible.length)} shown</span>
              </div>
            </div>
          </div>

          <div className="work-scenes">
            {visible.map((p, i) => {
              const gi = projects.findIndex((x) => x.id === p.id);
              return (
                <article
                  className={"work-scene" + (i % 2 ? " is-flip" : "")}
                  data-scene
                  data-id={p.id}
                  key={p.id}
                >
                  <div className="wrap">
                    <div className="ws-frame">
                    <div className="ws-top" data-reveal>
                      <span className="ws-eyebrow">
                        Work {pad2(gi + 1)} — {p.field}
                      </span>
                      <span className="ws-count">
                        {pad2(gi + 1)} / {pad2(projects.length)}
                      </span>
                    </div>

                    <button
                      className="ws-stage"
                      type="button"
                      aria-label={`${p.name} 상세 보기`}
                      onClick={(e) => openModal(p.id, e.currentTarget)}
                    >
                      <div className="ws-plate" data-grow>
                        <div className="ws-img">
                          <img src={asset(p.img)} alt={p.imgAlt} loading="lazy" decoding="async" />
                        </div>
                        <div className="ws-veil" aria-hidden="true" />
                        <span
                          className={
                            "ws-status" + (p.status === "사용승인" ? " is-done" : "")
                          }
                        >
                          {p.status}
                        </span>
                        <span className="ws-view" aria-hidden="true">
                          View project <i>↗</i>
                        </span>
                      </div>
                    </button>

                    <div className="ws-info">
                      <div className="ws-name-wrap" data-reveal-rise style={delay(60)}>
                        <h3 className="ws-name">{p.name}</h3>
                        <p className="ws-sub">{p.desc}</p>
                      </div>
                      <div className="ws-side" data-reveal style={delay(180)}>
                        <p className="ws-meta">{p.meta}</p>
                        <ul className="ws-specs">
                          {p.spec.slice(0, 4).map(([k, v]) => (
                            <li key={k}>
                              <span>{k}</span>
                              {v}
                            </li>
                          ))}
                        </ul>
                        <button
                          className="link ws-open"
                          type="button"
                          onClick={(e) => openModal(p.id, e.currentTarget)}
                        >
                          프로젝트 보기 <i aria-hidden="true">↗</i>
                        </button>
                      </div>
                    </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="wrap">
            {visible.length === 0 && <p className="empty">조건에 맞는 프로젝트가 없습니다.</p>}
          </div>
        </section>

        {/* ---------- 03 DISCIPLINES ---------- */}
        <section className="section disciplines" id="disciplines">
          <div className="wrap">
            <div className="sec-head">
              <div className="sec-head-top" data-reveal>
                <span>03 — Disciplines</span>
                <span>{pad2(disciplines.length)} Fields</span>
              </div>
              <div className="sec-head-main">
                <h2 className="sec-display" data-reveal>
                  What we <em>do</em>
                </h2>
                <p className="sec-note" data-reveal style={delay(120)}>
                  대지 조건과 법규를 먼저 읽고, 계획과 인허가, 실시설계 도서를 같은 기준으로
                  정리합니다.
                </p>
              </div>
            </div>

            <div className="disc-list">
              {disciplines.map((d, i) => (
                <div
                  className={"disc-item" + (openDisc === i ? " is-open" : "")}
                  key={d.en}
                  data-reveal
                  style={delay(i * 70)}
                >
                  <button
                    className="disc-btn"
                    type="button"
                    aria-expanded={openDisc === i}
                    aria-controls={`dp${i}`}
                    onClick={() => setOpenDisc(openDisc === i ? null : i)}
                  >
                    <span className="disc-no" aria-hidden="true">
                      {pad2(i + 1)}
                    </span>
                    <span className="disc-en">{d.en}</span>
                    <span className="disc-ko">{d.ko}</span>
                    <span className="disc-plus" aria-hidden="true" />
                  </button>
                  <div className="disc-panel" id={`dp${i}`}>
                    <div className="disc-panel-in">
                      <p>{d.body}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- 04 LAB ---------- */}
        <section className="section lab" id="lab">
          <div className="wrap">
            <div className="sec-head">
              <div className="sec-head-top" data-reveal>
                <span>04 — BIM · AI · Rhino Lab</span>
                <span>Research &amp; Tools</span>
              </div>
              <div className="sec-head-main">
                <h2 className="sec-display" data-reveal>
                  The <em>Lab</em>
                </h2>
                <p className="sec-note" data-reveal style={delay(120)}>
                  도면을 그리기 전에 규칙을 만듭니다. 형태와 조건을 모델에 먼저 넣고, 검토를 끝낸
                  뒤 도면으로 옮깁니다.
                </p>
              </div>
            </div>

            <div className="lab-split">
              <figure className="lab-figure" data-reveal>
                <div className="lab-figure-media" data-grow>
                  <img
                    src={asset(labImage)}
                    alt="제주 사무소의 우드 테이블과 1:50 백색 건축 모형, 도면이 놓인 스튜디오 전경"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption>
                  <span>Kwanglim Studio — Jeju</span>
                  <span>1:50 model · Rhino 9</span>
                </figcaption>
              </figure>

              <div className="lab-cards">
                {lab.map(([no, title, body], i) => (
                  <div className="lab-card" key={no} data-reveal style={delay(i * 100)}>
                    <span className="no">{no}</span>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Loop Drift — 도구 띠가 한 방향으로 흐른다 */}
          <div className="tool-marquee" aria-label="활용 도구와 분야">
            <div className="tool-track">
              <ul className="tool-group">
                {tools.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <ul className="tool-group" aria-hidden="true">
                {tools.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ---------- 05 STUDIO ---------- */}
        <section className="section studio" id="studio">
          <div className="wrap">
            <div className="sec-head">
              <div className="sec-head-top" data-reveal>
                <span>05 — Studio</span>
                <span>Jeju, Korea</span>
              </div>
              <div className="sec-head-main">
                <h2 className="sec-display" data-reveal>
                  The <em>Studio</em>
                </h2>
                <p className="sec-note" data-reveal style={delay(120)}>
                  한 사람이 상담에서 준공까지 책임지는 사무소입니다.
                </p>
              </div>
            </div>

            <div className="studio-grid">
              <div>
                <p className="studio-quote">
                  <span className="quote-line" data-reveal-rise>
                    “도면은 시공을 견디는
                  </span>
                  <br />
                  <span className="quote-line" data-reveal-rise style={delay(140)}>
                    문서여야 한다고 생각합니다.”
                  </span>
                </p>
                <p className="studio-sign" data-reveal style={delay(220)}>
                  <b>오준철</b> 대표 건축사 · {regNo}
                </p>
              </div>
              <div className="studio-cols" data-reveal style={delay(120)}>
                <div>
                  <p>
                    광림건축사사무소는 제주시와 서귀포시를 중심으로 단독주택과 공동주거, 근린시설의
                    설계·인허가·감리를 직접 수행합니다. 대지의 조건을 먼저 확인하고, 법규와 구조가
                    허락하는 범위 안에서 계획을 세웁니다.
                  </p>
                  <p>
                    인허가 도서와 실시설계 도면, BIM 모델을 같은 기준으로 관리해 현장에서 해석이
                    갈리지 않도록 합니다.
                  </p>
                </div>
                <div>
                  <p>
                    Rhino 9 · Grasshopper와 BIM을 실무에 그대로 씁니다. 배치 대안 비교, 물량 검토,
                    반복 수정을 모델에서 먼저 끝내고 도면으로 옮깁니다.
                  </p>
                  <p>
                    건축사 대상 세미나와 워크숍을 진행하며, 사무소에서 쓰는 도구를 직접 만들어
                    실무에 적용합니다.
                  </p>
                </div>
              </div>
            </div>

            <ol className="process" data-scene>
              {processSteps.map(([no, title, body], i) => (
                <li key={no} data-reveal style={delay(i * 90)}>
                  <span className="no">{no}</span>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ol>

            <dl className="practice" data-reveal>
              {practice.map(([k, v]) => (
                <div className="row" key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <Insights />

        {/* ---------- 07 CONTACT — 마지막 장면(풀블리드 패럴랙스 + 두 버튼) ---------- */}
        <section className="contact" id="contact" data-drag data-scene>
          <div className="contact-stage" aria-hidden="true">
            <div className="contact-layer contact-layer--bg">
              <div className="contact-drift">
                <img src={asset(heroImage)} alt="" loading="lazy" decoding="async" />
              </div>
            </div>
            <div className="contact-layer contact-layer--mist">
              <span className="mist-band mist-band--a" />
            </div>
            <div className="contact-shade" />
          </div>

          <div className="contact-inner wrap">
            <span className="overline contact-eyebrow" data-reveal>
              07 — Contact · Jeju · Seogwipo
            </span>
            <h2 className="contact-h" data-reveal-rise style={delay(60)}>
              Start a <em>conversation</em>
            </h2>
            <p className="contact-ko" data-reveal style={delay(160)}>
              <span>제주시와 서귀포시에서 설계·인허가·감리를 직접 수행합니다.</span>{" "}
              <span>대지와 일정을 알려 주시면 다음 단계를 함께 정리합니다.</span>
            </p>

            <dl className="contact-list" data-reveal style={delay(240)}>
              {contact.map(([k, v]) => (
                <div className="contact-row" key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>

            <div className="contact-actions" data-reveal style={delay(320)}>
              <a className="btn" href="#projects">
                프로젝트 다시 보기
              </a>
              <a className="link" href="#top">
                맨 위로 ↑
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-foot">
        <div className="wrap">
          <div className="foot-top">
            <div className="foot-mark">
              Kwanglim
              <span>광림건축사사무소 — Architects, Jeju</span>
            </div>
            <div className="foot-cols">
              <div className="foot-col">
                <h4>General</h4>
                <ul>
                  {menu.map(([href, en]) => (
                    <li key={href}>
                      <a href={href}>{en}</a>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="foot-col">
                <h4>Contact</h4>
                <ul>
                  <li>
                    <span className="dim">공개 연락처 준비 중</span>
                  </li>
                  <li>
                    <span className="dim">제주특별자치도 제주시 · 서귀포시</span>
                  </li>
                  <li>
                    <span className="dim">{regNo}</span>
                  </li>
                </ul>
              </div>
              <div className="foot-col">
                <h4>Practice</h4>
                <ul>
                  <li>
                    <span className="dim">광림건축사사무소</span>
                  </li>
                  <li>
                    <span className="dim">대표 건축사 오준철</span>
                  </li>
                  <li>
                    <span className="dim">Rhino 9 · Grasshopper · BIM</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="foot-bottom">
            <span>© 광림건축사사무소 2026</span>
            <span>Kwanglim Architects · Jeju, Korea</span>
            <span>{regNo}</span>
          </div>
        </div>
      </footer>

      {/* ---------- PROJECT DRAWER ---------- */}
      <div
        className={"drawer" + (modalProject ? " is-open" : "")}
        id="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="m-name"
        aria-hidden={!modalProject}
      >
        <div className="drawer-backdrop" onClick={closeModal} aria-hidden="true" />
        <div className="drawer-panel">
          <div className="drawer-bar">
            <button className="close-btn" type="button" data-close onClick={closeModal}>
              Close {X_ICON}
            </button>
            <span>
              Project {modalIndex >= 0 ? `${pad2(modalIndex + 1)} / ${pad2(projects.length)}` : ""}
            </span>
          </div>
          {modalProject && (
            <>
              <div className="drawer-media">
                <img src={asset(modalProject.img)} alt={modalProject.imgAlt} decoding="async" />
                <span
                  className={
                    "ws-status" + (modalProject.status === "사용승인" ? " is-done" : "")
                  }
                >
                  {modalProject.status}
                </span>
              </div>
              <div className="drawer-content">
                <p className="drawer-meta-line">
                  <span>{modalProject.field}</span>
                  <span>{modalProject.year}</span>
                </p>
                <h2 className="drawer-h" id="m-name">
                  {modalProject.name}
                </h2>
                <p className="drawer-sub">{modalProject.desc}</p>
                <p className="drawer-meta">{modalProject.meta}</p>

                <div className="drawer-body">
                  <div className="drawer-label">개요</div>
                  <div className="drawer-text">
                    <p>{modalProject.body}</p>
                    <dl className="spec">
                      {modalProject.spec.map(([k, v]) => (
                        <div className="spec-row" key={k}>
                          <dt>{k}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>

                <nav className="drawer-nav" aria-label="다른 프로젝트">
                  <button className="prev" type="button" onClick={() => stepModal(-1)}>
                    <small>← 이전</small>
                    <span>{projects[(modalIndex - 1 + projects.length) % projects.length].name}</span>
                  </button>
                  <button className="next" type="button" onClick={() => stepModal(1)}>
                    <small>다음 →</small>
                    <span>{projects[(modalIndex + 1) % projects.length].name}</span>
                  </button>
                </nav>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

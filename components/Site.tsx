"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Insights from "./Insights";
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

export default function Site() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openDisc, setOpenDisc] = useState<number | null>(0);
  const [fDisc, setFDisc] = useState("all");
  const [fStatus, setFStatus] = useState("all");
  const [modalId, setModalId] = useState<string | null>(null);

  const openerRef = useRef<HTMLElement | null>(null);

  /* ---------- header state ---------- */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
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

  /* ---------- scroll reveal ---------- */
  useEffect(() => {
    document.body.classList.add("has-js");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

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
      <header className={"site-head" + (scrolled ? " is-scrolled" : "")} id="head">
        <div className="head-inner">
          <a className="wordmark" href="#top" aria-label="광림건축사사무소 — 맨 위로">
            <span className="wordmark-en">Kwanglim</span>
            <span className="wordmark-ko">광림건축사사무소</span>
          </a>
          <nav className="head-nav" aria-label="섹션 바로가기">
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
              <a className="menu-link" key={href} href={href} onClick={() => setMenuOpen(false)}>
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
        {/* ---------- HERO ---------- */}
        <section className="hero" id="top" aria-label="광림건축사사무소">
          <div className="hero-media" aria-hidden="true">
            <img src={asset(heroImage)} alt="" fetchPriority="high" decoding="async" />
          </div>
          <div className="hero-shade" aria-hidden="true" />
          <div className="hero-inner wrap">
            <div className="hero-eyebrow">
              <span className="hero-eyebrow-line" aria-hidden="true" />
              <span>Kwanglim Architects — Jeju, Korea</span>
            </div>

            <div className="hero-copy">
              <h1 className="hero-title">
                제주에서 대지와 구조,
                <br />
                사람의 삶을 짓다.
              </h1>
              <p className="hero-en">
                <em>Architecture of place, structure &amp; life</em>
              </p>
            </div>

            <div className="hero-foot">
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

        {/* ---------- MANIFESTO ---------- */}
        <section className="section manifesto" id="manifesto">
          <div className="wrap">
            <div className="manifesto-top">
              <span className="overline">01 — Practice</span>
              <div>
                <p className="manifesto-lead" data-reveal>
                  대지의 조건을 먼저 읽고, 구조가 허락하는 범위 안에서, 오래 남는 건축을 설계합니다.
                </p>
                <div className="manifesto-body" data-reveal>
                  <p>
                    광림건축사사무소는 제주시와 서귀포시를 중심으로 단독주택과 공동주거, 근린시설의
                    설계·인허가·감리를 직접 수행합니다. 결정의 근거를 도면과 문서에 함께 남깁니다.
                  </p>
                  <p>
                    도면은 시공을 견디는 문서여야 한다고 생각합니다. 인허가 도서와 실시설계 도면,
                    BIM 모델을 같은 기준으로 관리해 현장에서 해석이 갈리지 않도록 합니다.
                  </p>
                </div>
              </div>
            </div>

            <div className="manifesto-caps">
              {capabilities.map(([k, t, d]) => (
                <div className="cap" key={k} data-reveal>
                  <span className="cap-k">{k}</span>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- SELECTED WORKS ---------- */}
        <section className="section works" id="projects">
          <div className="wrap">
            <div className="sec-head">
              <div className="sec-head-top">
                <span>02 — Selected Works</span>
                <span>{pad2(projects.length)} Projects</span>
              </div>
              <div className="sec-head-main">
                <h2 className="sec-display" data-reveal>
                  Selected <em>Works</em>
                </h2>
                <p className="sec-note" data-reveal>
                  다섯 개의 프로젝트. 설계와 인허가, 검토의 기록입니다. 대지와 구조를 읽고 도면으로
                  옮긴 작업을 선별해 실었습니다.
                </p>
              </div>
            </div>

            <div className="works-toolbar">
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

            <div className="works-grid">
              {visible.map((p) => (
                <article className="work-card" data-id={p.id} key={p.id}>
                  <button
                    className="work-btn"
                    type="button"
                    aria-label={`${p.name} 상세 보기`}
                    onClick={(e) => openModal(p.id, e.currentTarget)}
                  >
                    <div className="work-media">
                      <img src={asset(p.img)} alt={p.imgAlt} loading="lazy" decoding="async" />
                      <div className="work-veil" aria-hidden="true" />
                      <span className="work-no" aria-hidden="true">
                        {pad2(projects.findIndex((x) => x.id === p.id) + 1)}
                      </span>
                      <span
                        className={
                          "work-status" + (p.status === "사용승인" ? " is-done" : "")
                        }
                      >
                        {p.status}
                      </span>
                      <span className="work-view" aria-hidden="true">
                        View project <i>↗</i>
                      </span>
                    </div>
                    <div className="work-cap">
                      <div className="work-cap-row">
                        <h3 className="work-name">{p.name}</h3>
                        <span className="work-year">{p.year}</span>
                      </div>
                      <p className="work-desc">{p.desc}</p>
                      <p className="work-field">{p.field}</p>
                    </div>
                  </button>
                </article>
              ))}
            </div>
            {visible.length === 0 && <p className="empty">조건에 맞는 프로젝트가 없습니다.</p>}
          </div>
        </section>

        {/* ---------- DISCIPLINES ---------- */}
        <section className="section disciplines" id="disciplines">
          <div className="wrap">
            <div className="sec-head sec-head--dark">
              <div className="sec-head-top">
                <span>03 — Disciplines</span>
                <span>{pad2(disciplines.length)} Fields</span>
              </div>
              <div className="sec-head-main">
                <h2 className="sec-display" data-reveal>
                  What we <em>do</em>
                </h2>
                <p className="sec-note" data-reveal>
                  대지 조건과 법규를 먼저 읽고, 계획과 인허가, 실시설계 도서를 같은 기준으로
                  정리합니다.
                </p>
              </div>
            </div>

            <div className="disc-list">
              {disciplines.map((d, i) => (
                <div className={"disc-item" + (openDisc === i ? " is-open" : "")} key={d.en}>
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

        {/* ---------- LAB ---------- */}
        <section className="section lab" id="lab">
          <div className="wrap">
            <div className="sec-head">
              <div className="sec-head-top">
                <span>04 — BIM · AI · Rhino Lab</span>
                <span>Research &amp; Tools</span>
              </div>
              <div className="sec-head-main">
                <h2 className="sec-display" data-reveal>
                  The <em>Lab</em>
                </h2>
                <p className="sec-note" data-reveal>
                  도면을 그리기 전에 규칙을 만듭니다. 형태와 조건을 모델에 먼저 넣고, 검토를 끝낸
                  뒤 도면으로 옮깁니다.
                </p>
              </div>
            </div>

            <div className="lab-split">
              <figure className="lab-figure" data-reveal>
                <div className="lab-figure-media">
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
                {lab.map(([no, title, body]) => (
                  <div className="lab-card" key={no} data-reveal>
                    <span className="no">{no}</span>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </div>
                ))}
              </div>
            </div>

            <ul className="tool-strip" aria-label="활용 도구와 분야">
              {[
                "Rhino 9",
                "Grasshopper",
                "BIM Modeling",
                "Computational Design",
                "Structural & Code Review",
                "AI Workflow",
              ].map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- STUDIO ---------- */}
        <section className="section studio" id="studio">
          <div className="wrap">
            <div className="sec-head">
              <div className="sec-head-top">
                <span>05 — Studio</span>
                <span>Jeju, Korea</span>
              </div>
              <div className="sec-head-main">
                <h2 className="sec-display" data-reveal>
                  The <em>Studio</em>
                </h2>
                <p className="sec-note" data-reveal>
                  한 사람이 상담에서 준공까지 책임지는 사무소입니다.
                </p>
              </div>
            </div>

            <div className="studio-grid">
              <div data-reveal>
                <p className="studio-quote">
                  “도면은 시공을 견디는 문서여야 한다고 생각합니다.”
                </p>
                <p className="studio-sign">
                  <b>오준철</b> 대표 건축사 · {regNo}
                </p>
              </div>
              <div className="studio-cols" data-reveal>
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

            <ol className="process">
              {processSteps.map(([no, title, body]) => (
                <li key={no} data-reveal>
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

        {/* ---------- CONTACT ---------- */}
        <section className="section contact" id="contact">
          <div className="wrap">
            <div className="sec-head sec-head--dark">
              <div className="sec-head-top">
                <span>07 — Contact</span>
                <span>Jeju · Seogwipo</span>
              </div>
              <div className="sec-head-main">
                <h2 className="sec-display" data-reveal>
                  Start a <em>conversation</em>
                </h2>
                <p className="sec-note" data-reveal>
                  제주시와 서귀포시에서 설계·인허가·감리를 직접 수행합니다.
                </p>
              </div>
            </div>

            <div className="contact-grid">
              <h3 className="contact-h" data-reveal>
                상담은 사무소로 문의를 받습니다.
                <br />
                대지와 일정을 알려 주시면 다음 단계를 함께 정리합니다.
              </h3>
              <dl className="contact-list" data-reveal>
                {contact.map(([k, v]) => (
                  <div className="contact-row" key={k}>
                    <dt className="k">{k}</dt>
                    <dd className="v">{v}</dd>
                  </div>
                ))}
              </dl>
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
                    "work-status" + (modalProject.status === "사용승인" ? " is-done" : "")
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

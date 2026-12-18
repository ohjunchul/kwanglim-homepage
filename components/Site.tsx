"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { plates } from "./Plates";
import Insights from "./Insights";
import {
  band,
  bandStart,
  byId,
  contact,
  disciplines,
  fields,
  heroLines,
  lab,
  menu,
  practice,
  process,
  projects,
  statuses,
  type Project,
} from "@/data/site";

const CHEV = (
  <svg className="filter-chev" viewBox="0 0 9 6" aria-hidden="true">
    <path d="M0 0.6 L4.5 5 L9 0.6" />
  </svg>
);

const X_ICON = (
  <svg viewBox="0 0 11 11" aria-hidden="true">
    <path d="M1 1 L10 10 M10 1 L1 10" fill="none" stroke="currentColor" strokeWidth="1" />
  </svg>
);

const RIDGE = (
  <svg className="ridge" viewBox="0 0 26 16" aria-hidden="true">
    <path d="M0.5 15 L4.4 8.4 L7.6 11.2 L11.8 3.2 L15.6 9.2 L18.4 6.4 L22.2 12 L25.5 8.6" />
  </svg>
);

const ARROW_L = (
  <svg viewBox="0 0 22 10" aria-hidden="true">
    <path d="M22 5 L1 5 M6 1 L1 5 L6 9" />
  </svg>
);

const ARROW_R = (
  <svg viewBox="0 0 22 10" aria-hidden="true">
    <path d="M0 5 L21 5 M16 1 L21 5 L16 9" />
  </svg>
);

const pad2 = (n: number) => ("0" + n).slice(-2);

export default function Site() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState(bandStart);
  const [openDisc, setOpenDisc] = useState<number | null>(null);
  const [fDisc, setFDisc] = useState("all");
  const [fStatus, setFStatus] = useState("all");
  const [modalId, setModalId] = useState<string | null>(null);

  const bandRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  /* ---------- header ---------- */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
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
      if (modalId) setModalId(null);
      else if (menuOpen) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen, modalId]);

  /* ---------- band centering ---------- */
  const center = useCallback((index: number, animate = true) => {
    const track = trackRef.current;
    const container = bandRef.current;
    if (!track || !container) return;
    const cs = getComputedStyle(document.documentElement);
    const side = parseFloat(cs.getPropertyValue("--slide-side")) || 327;
    const act = parseFloat(cs.getPropertyValue("--slide-active")) || 520;
    const shift = container.clientWidth / 2 - (index * side + act / 2);
    if (!animate) track.style.transition = "none";
    track.style.transform = `translateX(${shift}px)`;
    if (!animate) {
      void track.offsetWidth;
      track.style.transition = "";
    }
  }, []);

  useEffect(() => {
    center(active, false);
  }, [active, center]);

  useEffect(() => {
    const onResize = () => center(active, false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [active, center]);

  /* ---------- modal helpers ---------- */
  const modalProject: Project | null = modalId ? byId(modalId) : null;
  const modalIndex = modalProject ? projects.findIndex((p) => p.id === modalProject.id) : -1;

  const openModal = (id: string, from: HTMLElement | null) => {
    openerRef.current = from;
    setModalId(id);
    const modal = document.getElementById("modal");
    if (modal) modal.scrollTop = 0;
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
    const modal = document.getElementById("modal");
    if (modal) modal.scrollTop = 0;
  };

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

  const slides = band.map((id) => byId(id));

  return (
    <>
      <header className={"site-head" + (scrolled ? " is-scrolled" : "")} id="head">
        <div className="head-inner">
          <a className="wordmark" href="#top">광림건축사사무소</a>
          <button
            className="menu-btn"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="menu"
            onClick={() => setMenuOpen(true)}
          >
            Menu
          </button>
          {RIDGE}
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
          <span className="wordmark">광림건축사사무소</span>
          <button className="close-btn" type="button" onClick={() => setMenuOpen(false)}>
            Close {X_ICON}
          </button>
        </div>
        <div className="menu-body">
          <nav className="menu-list" aria-label="주요 메뉴">
            {menu.map(([href, en, ko]) => (
              <a className="menu-link" key={href} href={href} onClick={() => setMenuOpen(false)}>
                {en}
                <small>{ko}</small>
              </a>
            ))}
          </nav>
          <div className="menu-foot">
            <span>광림건축사사무소</span>
            <span>제주특별자치도 제주시 · 서귀포시</span>
            <span>제주특별자치도-건축사 사무소-1134</span>
          </div>
        </div>
      </div>

      <main id="main">
        <section className="hero" id="top">
          <div className="wrap">
            <h1 className="hero-h">
              {heroLines.map((line, i) => (
                <span key={line}>
                  {line}
                  {i < heroLines.length - 1 ? " " : ""}
                </span>
              ))}
            </h1>
          </div>
        </section>

        <div className="band" id="band" ref={bandRef} onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setActive((active - 1 + slides.length) % slides.length);
          if (e.key === "ArrowRight") setActive((active + 1) % slides.length);
        }}>
          <div className="band-track" id="band-track" ref={trackRef}>
            {slides.map((p, i) => (
              <figure className={"slide" + (i === active ? " is-active" : "")} data-id={p.id} key={p.id}>
                <div className="slide-art" dangerouslySetInnerHTML={{ __html: plates[p.plate] }} />
                <button
                  className="slide-hit"
                  type="button"
                  aria-label={`${p.name} 보기`}
                  aria-current={i === active ? "true" : undefined}
                  onClick={() => setActive(i)}
                />
                <figcaption className="slide-cap">
                  <div className="slide-name">{p.name}</div>
                  <div className="slide-desc">{p.desc}</div>
                </figcaption>
              </figure>
            ))}
          </div>
          <button
            className="band-nav band-nav--prev"
            type="button"
            aria-label="이전 프로젝트"
            onClick={() => setActive((active - 1 + slides.length) % slides.length)}
          >
            {ARROW_L}
          </button>
          <button
            className="band-nav band-nav--next"
            type="button"
            aria-label="다음 프로젝트"
            onClick={() => setActive((active + 1) % slides.length)}
          >
            {ARROW_R}
          </button>
        </div>

        <section className="section" id="disciplines">
          <div className="wrap grid12">
            <div className="disc-label">
              <span className="label">Disciplines</span>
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
                    <span className="disc-glyph" aria-hidden="true" />
                    <span className="disc-name">{d.en}</span>
                    <span className="disc-ko">{d.ko}</span>
                  </button>
                  <div className="disc-panel" id={`dp${i}`}>
                    <p>{d.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="projects">
          <div className="wrap">
            <div className="sec-head">
              <p className="statement">
                <span className="ghost">Projects</span> 다섯 개의 프로젝트. 설계와 인허가, 검토의
                기록입니다. 사진이 준비되지 않은 자리는 도면으로 대신합니다.
              </p>
            </div>
            <div className="filters">
              <div className="filter">
                {CHEV}
                <select
                  aria-label="분야로 거르기"
                  className={fDisc === "all" ? "is-empty" : undefined}
                  value={fDisc}
                  onChange={(e) => setFDisc(e.target.value)}
                >
                  {fields.map(([v, t]) => (
                    <option value={v} key={v}>{t}</option>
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
                    <option value={v} key={v}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="filter filter--reset">
                <button
                  className="filter-reset"
                  type="button"
                  onClick={() => {
                    setFDisc("all");
                    setFStatus("all");
                  }}
                >
                  All
                </button>
              </div>
            </div>
            <div className="grid-meta">
              <span>{filterLabel}</span>
              <span className="num">{pad2(visible.length)}</span>
            </div>
            <div className="cards">
              {visible.map((p) => (
                <article className="card" data-id={p.id} key={p.id}>
                  <button
                    className="card-btn"
                    type="button"
                    aria-label={`${p.name} 상세 보기`}
                    onClick={(e) => openModal(p.id, e.currentTarget)}
                  >
                    <div className="card-art" dangerouslySetInnerHTML={{ __html: plates[p.plate] }} />
                    <div className="card-cap">
                      <div className="card-line">
                        <span className="card-name">{p.name}</span>
                        <span className="card-desc">{p.desc}</span>
                      </div>
                      <div className="card-meta">{p.field}</div>
                      <div className="card-meta">{p.year}</div>
                    </div>
                  </button>
                </article>
              ))}
            </div>
            {visible.length === 0 && (
              <p className="empty">조건에 맞는 프로젝트가 없습니다.</p>
            )}
          </div>
        </section>

        <section className="section" id="studio">
          <div className="wrap grid12">
            <div className="studio-label">
              <span className="label">Studio</span>
            </div>
            <div className="studio-body">
              <p className="studio-lead">한 사람이 상담에서 준공까지 책임지는 사무소입니다.</p>
              <div className="studio-cols">
                <div>
                  <p>
                    광림건축사사무소는 제주시와 서귀포시를 중심으로 단독주택과 공동주거, 근린시설의
                    설계·인허가·감리를 직접 수행합니다. 대지의 조건을 먼저 확인하고, 법규와 구조가
                    허락하는 범위 안에서 계획을 세웁니다.
                  </p>
                  <p>
                    도면은 시공을 견디는 문서여야 한다고 생각합니다. 인허가 도서와 실시설계 도면,
                    BIM 모델을 같은 기준으로 관리해 현장에서 해석이 갈리지 않도록 합니다.
                  </p>
                </div>
                <div>
                  <p>
                    Rhino 9 · Grasshopper와 BIM을 실무에 그대로 씁니다. 배치 대안 비교, 물량 검토,
                    반복 수정을 모델에서 먼저 끝내고 도면으로 옮깁니다.
                  </p>
                  <p>
                    건축사 대상 세미나와 워크숍을 진행하며, 사무소에서 쓰는 도구를 직접 만들어 실무에
                    적용합니다.
                  </p>
                  <p className="studio-sign">오준철 · 대표 건축사</p>
                </div>
              </div>
              <ol className="process">
                {process.map(([no, title, body]) => (
                  <li key={no}>
                    <span className="no">{no}</span>
                    <span className="t">{title}</span>
                    <span className="d">{body}</span>
                  </li>
                ))}
              </ol>
              <dl className="practice">
                {practice.map(([k, v]) => (
                  <div className="row" key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className="section" id="lab">
          <div className="wrap grid12">
            <div className="contact-label">
              <span className="label">BIM &amp; AI Lab</span>
            </div>
            <div className="contact-body">
              <p className="lab-lead">
                도면을 그리기 전에 규칙을 만듭니다. 형태와 조건을 모델에 먼저 넣고, 검토를 끝낸 뒤
                도면으로 옮깁니다.
              </p>
            </div>
          </div>
          <div className="lab-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: plates.GRAPH }} />
          <div className="wrap">
            <div className="lab-grid">
              {lab.map(([no, title, body]) => (
                <div className="lab-item" key={no}>
                  <span className="no">{no}</span>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Insights />

        <section className="section" id="contact">
          <div className="wrap grid12">
            <div className="contact-label">
              <span className="label">Contact</span>
            </div>
            <div className="contact-body">
              <h2 className="contact-h">
                상담은 사무소로 문의를 받습니다. 대지와 일정을 알려 주시면 다음 단계를 함께
                정리합니다.
              </h2>
              <div className="contact-list">
                {contact.map(([k, v]) => (
                  <div className="contact-row" key={k}>
                    <span className="k">{k}</span>
                    <span className="v" dangerouslySetInnerHTML={{ __html: v }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-foot">
        <div className="wrap grid12">
          <div className="foot-word">
            <div className="foot-cols">
              <div className="foot-col">
                <h4>General</h4>
                <ul>
                  <li><a href="#projects">Projects</a></li>
                  <li><a href="#disciplines">Disciplines</a></li>
                  <li><a href="#lab">BIM &amp; AI Lab</a></li>
                  <li><a href="#insights">Insights</a></li>
                  <li><a href="#studio">Studio</a></li>
                  <li><a href="#contact">Contact</a></li>
                </ul>
              </div>
              <div className="foot-col">
                <h4>Contact</h4>
                <ul>
                  <li><span className="dim">공개 연락처 준비 중</span></li>
                  <li><span className="dim">제주특별자치도 제주시 · 서귀포시</span></li>
                  <li><span className="dim">제주특별자치도-건축사 사무소-1134</span></li>
                </ul>
              </div>
              <div className="foot-col">
                <h4>Practice</h4>
                <ul>
                  <li><span className="dim">광림건축사사무소</span></li>
                  <li><span className="dim">대표 건축사 오준철</span></li>
                  <li><span className="dim">제주특별자치도-건축사 사무소-1134</span></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div className="wrap">
          <div className="foot-bottom">
            <span>© 광림건축사사무소 2026</span>
            <span>Kwanglim Architects · Jeju, Korea</span>
          </div>
        </div>
      </footer>

      <div
        className={"modal" + (modalProject ? " is-open" : "")}
        id="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="m-name"
        aria-hidden={!modalProject}
      >
        <div className="modal-bar">
          <button className="close-btn" type="button" onClick={closeModal}>
            Close {X_ICON}
          </button>
          <span>Project {modalIndex >= 0 ? `${pad2(modalIndex + 1)} / ${pad2(projects.length)}` : ""}</span>
        </div>
        {modalProject && (
          <div className="modal-inner">
            <h2 className="modal-h" id="m-name">{modalProject.name}</h2>
            <p className="modal-sub">{modalProject.desc}</p>
            <div className="modal-meta">{modalProject.meta}</div>
            <div className="modal-art" dangerouslySetInnerHTML={{ __html: plates[modalProject.plate] }} />
            <div className="modal-body">
              <div className="label">개요</div>
              <div className="modal-text">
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
            <nav className="modal-nav" aria-label="다른 프로젝트">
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
        )}
      </div>
    </>
  );
}

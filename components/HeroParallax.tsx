"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { asset, heroImage, menu } from "@/data/site";
import {
  ppCameraAt,
  projectLayerOffset,
  resolveMotionIn,
  resolveMotionLoop,
  type LayerMotionIn,
  type LayerMotionLoop,
} from "./ParallaxEngine";

/**
 * 히어로 3단(실제 5층) 깊이 레이어 패럴랙스 컴포넌트.
 * SUMMIT hero.html (duration 20s, orbit 0%, spacing 100%, focal 1400, pivot 1550) 구조를
 * 광림건축사사무소의 제주 저녁 주택(hero-jeju.png)에 맞춰 전면 재구성한다.
 *
 * 깊이 레이어 배치 (뒤 → 앞):
 *  1) L0 하늘 배경 (depth 2400)        : public/images/layers/hero-sky.png (황혼 하늘 + 먼 한라산)
 *  2) L1 뒤 안개/구름 (depth 1950)     : Loop Drift (Strength 20%, seamless)
 *  3) L2 Kwanglim 거대 타이포 (1590)   : In Rise (Y +450, 1.6s, startsAt 0.3s, easeOut) — 건물 뒤에 배치
 *  4) L3 사이 안개/해무 (depth 1320)   : 글자와 건물 사이를 흐르는 저녁 빛과 안개
 *  5) L4 건물 전경 누끼 PNG (1060)     : public/images/layers/hero-fg.png — 글자 앞으로 지붕·매스가 겹쳐 튀어나옴
 *  6) L5 상·하단 UI 및 보조 카피 (760) : In Fade (1.0s, startsAt 1.6s / 1.8s, easeOut)
 *
 * 마우스 이동 및 포인터 드래그 시 각 레이어가 깊이별로 어긋나며 입체 회전하고,
 * 드래그를 놓으면 0.35초(SUMMIT returnSec) 동안 부드럽게 원위치로 복귀한다.
 */

const HERO_DURATION = 20;
const HERO_FOCAL = 1400;
const HERO_SPACING = 1.0;
const HERO_PIVOT = 1550;
const MAX_DEG = 14; // 드래그 시 최대 시점 회전각 (배경 여백 안에서 안전하게)
const HOVER_DEG = 4.2; // 마우스 호버 시 부드러운 시점 회전각
const RETURN_MS = 350; // SUMMIT view.returnSec = 0.35s

const TITLE_RISE: LayerMotionIn = {
  startsAt: 0.3,
  length: 1.6,
  easing: "easeOut",
  x: 0,
  y: 450,
  scale: 1,
  opacity: 0,
};

const MIST_BACK_LOOP: LayerMotionLoop = {
  startsAt: 0,
  period: 13.5,
  easing: "smooth",
  x: 78,
  y: 8,
};

const MIST_MID_LOOP: LayerMotionLoop = {
  startsAt: 0,
  period: 18.0,
  easing: "smooth",
  x: -95,
  y: -10,
};

interface HeroParallaxProps {
  menuOpen: boolean;
  onOpenMenu: () => void;
  regNo: string;
}

export default function HeroParallax({ menuOpen, onOpenMenu, regNo }: HeroParallaxProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const skyRef = useRef<HTMLDivElement | null>(null);
  const mistBackRef = useRef<HTMLDivElement | null>(null);
  const typoRef = useRef<HTMLDivElement | null>(null);
  const mistMidRef = useRef<HTMLDivElement | null>(null);
  const fgRef = useRef<HTMLDivElement | null>(null);
  const uiRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();

    // 카메라 시점 상태 (호버 목표 + 드래그 목표 + 부드러운 현재값 + 드래그 복귀 보간)
    let hoverYaw = 0;
    let hoverPitch = 0;
    let dragYaw = 0;
    let dragPitch = 0;
    let curYaw = 0;
    let curPitch = 0;

    let drag: { id: number; x: number; y: number; yaw0: number; pitch0: number } | null = null;
    let returnAnim: { yaw0: number; pitch0: number; t0: number } | null = null;

    const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

    const onPointerDown = (e: PointerEvent) => {
      if (reduce) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest("a, button")) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw0: dragYaw, pitch0: dragPitch };
      returnAnim = null;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // 캡처 미지원 브라우저 무시
      }
      el.classList.add("is-dragging");
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reduce) return;
      const rect = el.getBoundingClientRect();
      const half = Math.max(160, rect.width / 2);

      if (drag && e.pointerId === drag.id) {
        dragYaw = clamp(drag.yaw0 + ((e.clientX - drag.x) / half) * 20, MAX_DEG);
        dragPitch = clamp(drag.pitch0 + ((e.clientY - drag.y) / half) * 14, MAX_DEG * 0.72);
        return;
      }

      if (e.pointerType === "touch") return;
      // 마우스 위치에 따른 부드러운 3D 깊이 어긋남
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      hoverYaw = clamp(nx * 2 * HOVER_DEG, HOVER_DEG);
      hoverPitch = clamp(ny * 2 * (HOVER_DEG * 0.7), HOVER_DEG * 0.7);
    };

    const endDrag = (e?: PointerEvent) => {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      drag = null;
      el.classList.remove("is-dragging");
      if (Math.abs(dragYaw) > 0.01 || Math.abs(dragPitch) > 0.01) {
        returnAnim = { yaw0: dragYaw, pitch0: dragPitch, t0: performance.now() };
      }
    };

    const onPointerLeave = () => {
      if (!drag) {
        hoverYaw = 0;
        hoverPitch = 0;
      }
    };

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);
    el.addEventListener("lostpointercapture", endDrag);
    el.addEventListener("pointerleave", onPointerLeave);

    let raf = 0;

    const frame = (now: number) => {
      // 드래그를 놓은 뒤 0.35초(cubic easeOut) 동안 원래 위치로 복귀
      if (returnAnim) {
        const p = (now - returnAnim.t0) / RETURN_MS;
        if (p >= 1) {
          dragYaw = 0;
          dragPitch = 0;
          returnAnim = null;
        } else {
          const left = Math.pow(1 - Math.max(0, p), 3);
          dragYaw = returnAnim.yaw0 * left;
          dragPitch = returnAnim.pitch0 * left;
        }
      }

      const targetYaw = clamp(hoverYaw + dragYaw, MAX_DEG);
      const targetPitch = clamp(hoverPitch + dragPitch, MAX_DEG * 0.75);
      // 드래그 중에는 즉각 반응, 일반 호버는 묵직하고 매끄럽게 추적
      const lerp = drag ? 0.35 : 0.1;
      curYaw += (targetYaw - curYaw) * lerp;
      curPitch += (targetPitch - curPitch) * lerp;

      const t = reduce ? 10 : Math.max(0, (now - t0) / 1000);
      const rect = el.getBoundingClientRect();
      const W = Math.max(320, rect.width);
      const H = Math.max(320, rect.height);
      const isMobile = W < 640;

      const cam = ppCameraAt(
        t,
        HERO_DURATION,
        { orbit: 0, pivot: HERO_PIVOT },
        { yaw: curYaw, pitch: curPitch },
      );

      // L0: 하늘 배경 (depth 2400 — 가장 뒤)
      const pSky = projectLayerOffset(2400, HERO_SPACING, HERO_FOCAL, cam, W, H);
      if (skyRef.current) {
        skyRef.current.style.transform = `translate3d(${pSky.dx.toFixed(2)}px, ${pSky.dy.toFixed(2)}px, 0) scale(${(1.14 * pSky.scale).toFixed(4)})`;
      }

      // L1: 뒤 안개/구름 (depth 1950 — Loop Drift seamless)
      const pMistB = projectLayerOffset(1950, HERO_SPACING, HERO_FOCAL, cam, W, H);
      const loopB = resolveMotionLoop(MIST_BACK_LOOP, t, reduce);
      if (mistBackRef.current) {
        const mx = pMistB.dx + (loopB.x * W) / 1920;
        const my = pMistB.dy + (loopB.y * H) / 1080;
        mistBackRef.current.style.transform = `translate3d(${mx.toFixed(2)}px, ${my.toFixed(2)}px, 0)`;
      }

      // L2: Kwanglim 거대 타이포 (depth 1590 — 건물 뒤, Rise Y450 1.6s easeOut startsAt 0.3s)
      const pTypo = projectLayerOffset(1590, HERO_SPACING, HERO_FOCAL, cam, W, H);
      const titleMotion: LayerMotionIn = isMobile ? { ...TITLE_RISE, y: 210 } : TITLE_RISE;
      const inTypo = resolveMotionIn(titleMotion, t, reduce);
      if (typoRef.current) {
        const ty = pTypo.dy + (inTypo.y * Math.min(H, 1080)) / 1080;
        typoRef.current.style.transform = `translate3d(${pTypo.dx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${pTypo.scale.toFixed(4)})`;
        typoRef.current.style.opacity = inTypo.opacity.toFixed(4);
      }

      // L3: 사이 안개/해무 (depth 1320 — 글자와 건물 사이를 흐르는 얇은 저녁 안개)
      const pMistM = projectLayerOffset(1320, HERO_SPACING, HERO_FOCAL, cam, W, H);
      const loopM = resolveMotionLoop(MIST_MID_LOOP, t, reduce);
      if (mistMidRef.current) {
        const mx = pMistM.dx + (loopM.x * W) / 1920;
        const my = pMistM.dy + (loopM.y * H) / 1080;
        mistMidRef.current.style.transform = `translate3d(${mx.toFixed(2)}px, ${my.toFixed(2)}px, 0)`;
      }

      // L4: 건물 전경 누끼 투명 PNG (depth 1060 — 글자 앞을 확실히 겹치며 튀어나옴!)
      const pFg = projectLayerOffset(1060, HERO_SPACING, HERO_FOCAL, cam, W, H);
      if (fgRef.current) {
        fgRef.current.style.transform = `translate3d(${pFg.dx.toFixed(2)}px, ${pFg.dy.toFixed(2)}px, 0) scale(${(1.14 * pFg.scale).toFixed(4)})`;
      }

      // L5: 상·하단 UI 오버레이 (depth 860 — 가장 앞 미세 입체감)
      const pUi = projectLayerOffset(860, HERO_SPACING, HERO_FOCAL, cam, W, H);
      if (uiRef.current) {
        uiRef.current.style.transform = `translate3d(${(pUi.dx * 0.35).toFixed(2)}px, ${(pUi.dy * 0.35).toFixed(2)}px, 0)`;
      }

      // 검수 및 CSS 연계용 현재 시점 각도 노출
      el.dataset.yaw = curYaw.toFixed(2);
      el.dataset.pitch = curPitch.toFixed(2);

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", endDrag);
      el.removeEventListener("pointercancel", endDrag);
      el.removeEventListener("lostpointercapture", endDrag);
      el.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="hero hero-3d"
      id="top"
      aria-label="광림건축사사무소 히어로 장면"
    >
      {/* 3단(5층) 깊이 레이어 무대 */}
      <div className="hero-stage">
        {/* L0 (맨 뒤, depth 2400): 순수 제주 황혼 하늘 + 먼 한라산 배경 */}
        <div ref={skyRef} className="hero-layer hero-layer--sky" data-hero-layer="sky" aria-hidden="true">
          <img
            src={asset("layers/hero-sky.png")}
            alt=""
            fetchPriority="high"
            decoding="async"
          />
        </div>

        {/* L1 (하늘과 타이포 사이, depth 1950): 천천히 흐르는 저녁 구름/안개 (Loop Drift) */}
        <div ref={mistBackRef} className="hero-layer hero-layer--mist-back" data-hero-layer="mist-back" aria-hidden="true">
          <span className="hero-cloud hero-cloud--a" />
          <span className="hero-cloud hero-cloud--b" />
        </div>

        {/* L2 (중간, depth 1590): Kwanglim 거대 타이포 — 건물 뒤에서 Rise Y450으로 솟아오름 */}
        <div ref={typoRef} className="hero-layer hero-layer--typo" data-hero-layer="typo">
          <h1 className="hero-mega-3d">Kwanglim</h1>
        </div>

        {/* L3 (타이포와 건물 사이, depth 1320): 글자 앞·건물 뒤로 스며드는 제주 해무 & 노을빛 */}
        <div ref={mistMidRef} className="hero-layer hero-layer--mist-mid" data-hero-layer="mist-mid" aria-hidden="true">
          <span className="hero-cloud hero-cloud--c" />
          <span className="hero-cloud hero-cloud--d" />
        </div>

        {/* L4 (맨 앞, depth 1060): 누끼 딴 건물 전경 투명 PNG — 지붕과 매스가 글자 앞으로 겹쳐 튀어나옴 */}
        <div ref={fgRef} className="hero-layer hero-layer--fg" data-hero-layer="fg" aria-hidden="true">
          <img
            src={asset("layers/hero-fg.png")}
            alt="현무암과 노출 콘크리트, 황혼의 간접 조명이 어우러진 제주 주택 전경"
            fetchPriority="high"
            decoding="async"
          />
        </div>

        {/* 상단/하단 가독성 보강 셰이드 (건물과 글자 영역은 투명하게 열어 둠) */}
        <div className="hero-layer hero-layer--vignette" aria-hidden="true" />
      </div>

      {/* L5 (최전경 UI, depth 860): 상단 내비게이션 · 양옆 보조 카피 · 하단 등록정보 */}
      <div className="hero-inner wrap">
        <div className="hero-top">
          <a
            className="wordmark hero-fade"
            style={{ "--ad": "0.25s" } as CSSProperties}
            href="#top"
            aria-label="광림건축사사무소"
          >
            <span className="wordmark-en">Kwanglim</span>
            <span className="wordmark-ko">광림건축사사무소</span>
          </a>
          <nav
            className="bar-nav hero-fade"
            style={{ "--ad": "0.4s" } as CSSProperties}
            aria-label="섹션 바로가기"
          >
            {menu.map(([href, en]) => (
              <a key={href} href={href}>
                {en}
              </a>
            ))}
          </nav>
          <button
            className="menu-btn hero-fade"
            style={{ "--ad": "0.55s" } as CSSProperties}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="menu"
            onClick={onOpenMenu}
          >
            <span>Menu</span>
            <span className="menu-ico" aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>

        {/* SUMMIT 좌/우 보조 카피 — Fade 1s, startsAt 1.6s */}
        <div ref={uiRef} className="hero-side-copy">
          <p className="hero-side-left hero-fade" style={{ "--ad": "1.6s" } as CSSProperties}>
            제주에서 대지와 구조,
            <br />
            사람의 삶을 짓다.
          </p>
          <p className="hero-side-right hero-fade" style={{ "--ad": "1.6s" } as CSSProperties}>
            <span>Architecture of place,</span>
            <span>structure &amp; life</span>
            <em className="hero-drag-hint">Drag to explore depth</em>
          </p>
        </div>

        {/* 하단 사무소 정보 & 스크롤 큐 — Fade 1s, startsAt 1.8s */}
        <div className="hero-foot hero-fade" style={{ "--ad": "1.8s" } as CSSProperties}>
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

      {/* 원본 참조(SEO/폴백용 preload 힌트 없음, 이미 asset(heroImage)는 모달에서 사용) */}
      <span className="sr-only" data-orig-hero={asset(heroImage)} />
    </section>
  );
}

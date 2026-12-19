"use client";

import { useEffect, useRef, useState } from "react";
import { asset, type Project } from "@/data/site";
import {
  ppCameraAt,
  projectLayerOffset,
  resolveMotionIn,
  type LayerMotionIn,
} from "./ParallaxEngine";

/**
 * 대표작 5장면 3D 팝아웃 스테이지 컴포넌트.
 * SUMMIT peak1~3.html 모션 수치를 그대로 적용한다:
 *  - 장면 길이: 20초 · Orbit 10% (0.8deg) · Spacing 150% (1.5) · Pivot 2125
 *  - L1 작은 하늘/배경 액자 (depth 1300):
 *      In Grow · Length 1.0s · Starts at 0.0s · Easing easeOut · Scale 40% → 100% · Opacity 0% → 100%
 *  - L2 누끼 딴 건물 본체 투명 PNG (depth 700):
 *      In Rise · Length 1.6s · Starts at 0.5s · Easing easeOut · 출발 X 0 · Y +320 · Opacity 0% → 100%
 *
 * 스크롤 진입(IntersectionObserver) 시 뒤쪽 작은 액자가 먼저 커지고,
 * 정확히 0.5초 뒤 건물 본체가 액자 프레임 바깥으로 뚫고 솟아오른다.
 * 진입 후에는 Orbit 10% 자동 입체 유영 + 마우스/드래그 깊이 패럴랙스가 동작한다.
 */

const PEAK_DURATION = 20;
const PEAK_FOCAL = 1400;
const PEAK_SPACING = 1.5; // SUMMIT Spacing 150%
const PEAK_ORBIT = 0.8; // SUMMIT Orbit 10%
const PEAK_PIVOT = 2125;
const MAX_DEG = 16;
const HOVER_DEG = 5.5;
const RETURN_MS = 350;

const FRAME_GROW: LayerMotionIn = {
  startsAt: 0,
  length: 1.0,
  easing: "easeOut",
  x: 0,
  y: 0,
  scale: 0.4,
  opacity: 0,
};

const BLDG_RISE: LayerMotionIn = {
  startsAt: 0.5,
  length: 1.6,
  easing: "easeOut",
  x: 0,
  y: 320,
  scale: 1,
  opacity: 0,
};

interface WorkPopoutStageProps {
  project: Project;
  onOpen: (id: string, opener: HTMLElement | null) => void;
}

export default function WorkPopoutStage({ project, onOpen }: WorkPopoutStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const fgRef = useRef<HTMLDivElement | null>(null);
  const [entered, setEntered] = useState(false);

  // 드래그 중에는 클릭(모달 열기)이 오발되지 않도록 이동 거리를 추적
  const draggedDistRef = useRef(0);

  /* 1) 스크롤 진입 감지 (SUMMIT처럼 장면이 보일 때 처음부터 팝아웃 재생) */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      setEntered(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setEntered(true);
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* 2) 진입 후 rAF 루프: Grow(0s~1s) → 0.5s 뒤 Rise Y320(0.5s~2.1s) + Orbit 10% + Drag/Hover */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 아직 진입 전이라면 초기 숨김 상태 유지 (Reduced Motion 제외)
    if (!entered) {
      if (!reduce) {
        if (frameRef.current) {
          frameRef.current.style.transform = "translate3d(0, 0, 0) scale(0.4)";
          frameRef.current.style.opacity = "0";
        }
        if (fgRef.current) {
          fgRef.current.style.transform = "translate3d(0, 320px, 0) scale(1)";
          fgRef.current.style.opacity = "0";
        }
      }
      el.dataset.popoutState = "idle";
      return;
    }

    const t0 = performance.now();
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
      draggedDistRef.current = 0;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw0: dragYaw, pitch0: dragPitch };
      returnAnim = null;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // 무시
      }
      el.classList.add("is-dragging");
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reduce) return;
      const rect = el.getBoundingClientRect();
      const half = Math.max(140, rect.width / 2);

      if (drag && e.pointerId === drag.id) {
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        draggedDistRef.current = Math.max(draggedDistRef.current, Math.hypot(dx, dy));
        dragYaw = clamp(drag.yaw0 + (dx / half) * 24, MAX_DEG);
        dragPitch = clamp(drag.pitch0 + (dy / half) * 16, MAX_DEG * 0.72);
        return;
      }

      if (e.pointerType === "touch") return;
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      hoverYaw = clamp(nx * 2 * HOVER_DEG, HOVER_DEG);
      hoverPitch = clamp(ny * 2 * (HOVER_DEG * 0.65), HOVER_DEG * 0.65);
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
      const lerp = drag ? 0.35 : 0.1;
      curYaw += (targetYaw - curYaw) * lerp;
      curPitch += (targetPitch - curPitch) * lerp;

      const t = reduce ? 5 : Math.max(0, (now - t0) / 1000);
      const rect = el.getBoundingClientRect();
      const W = Math.max(300, rect.width);
      const H = Math.max(170, rect.height);

      // 뷰포트에 아예 안 보일 때는 연산 절약 (진입 3초 이후)
      const inView = rect.bottom > -200 && rect.top < window.innerHeight + 200;
      if (inView || t < 3.0) {
        const cam = ppCameraAt(
          t,
          PEAK_DURATION,
          { orbit: reduce ? 0 : PEAK_ORBIT, pivot: PEAK_PIVOT },
          { yaw: curYaw, pitch: curPitch },
        );

        // L1: 뒤쪽 작은 하늘/배경 액자 (depth 1300, Spacing 150%, Grow 40% -> 100%, startsAt 0s, 1.0s)
        const pFrame = projectLayerOffset(1300, PEAK_SPACING, PEAK_FOCAL, cam, W, H);
        const inFrame = resolveMotionIn(FRAME_GROW, t, reduce);
        if (frameRef.current) {
          const sc = inFrame.scale * pFrame.scale;
          frameRef.current.style.transform = `translate3d(${pFrame.dx.toFixed(2)}px, ${pFrame.dy.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
          frameRef.current.style.opacity = inFrame.opacity.toFixed(4);
        }

        // L2: 앞쪽 누끼 건물 본체 투명 PNG (depth 700, Spacing 150%, Rise Y320, startsAt 0.5s, 1.6s)
        const pFg = projectLayerOffset(700, PEAK_SPACING, PEAK_FOCAL, cam, W, H);
        const inFg = resolveMotionIn(BLDG_RISE, t, reduce);
        // 1080 기준 Y320을 현재 스테이지 높이에 비례 환산 (최소 140px 확보해 모바일에서도 시원하게 솟아오름)
        const risePx = inFg.y * Math.max(0.45, H / 1080);
        if (fgRef.current) {
          const tx = pFg.dx;
          const ty = pFg.dy + risePx;
          fgRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${pFg.scale.toFixed(4)})`;
          fgRef.current.style.opacity = inFg.opacity.toFixed(4);
        }

        el.dataset.popoutState = t >= 2.15 ? "settled" : "playing";
        el.dataset.frameScale = inFrame.scale.toFixed(3);
        el.dataset.fgRiseY = risePx.toFixed(1);
        el.dataset.fgOpacity = inFg.opacity.toFixed(3);
      }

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
  }, [entered]);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // 8px 이상 드래그했으면 입체 회전 조작으로 간주하고 모달을 열지 않는다
    if (draggedDistRef.current > 8) return;
    onOpen(project.id, e.currentTarget);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onOpen(project.id, e.currentTarget);
    }
  };

  return (
    <div
      ref={stageRef}
      className="ws-popout-stage"
      role="button"
      tabIndex={0}
      aria-label={`${project.name} 3D 장면 — 드래그하여 회전하거나 클릭해 상세 보기`}
      data-work-stage={project.id}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {/* L1 (뒤쪽, depth 1300): 작은 하늘/배경 액자 — Grow 40% → 100% */}
      <div ref={frameRef} className="ws-pop-layer ws-pop-layer--frame" data-pop-layer="frame">
        <img
          src={asset(project.frameImg)}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </div>

      {/* L2 (앞쪽, depth 700): 누끼 딴 건물 본체 투명 PNG — 0.5초 뒤 Rise Y320으로 액자 밖 팝아웃 */}
      <div ref={fgRef} className="ws-pop-layer ws-pop-layer--fg" data-pop-layer="fg">
        <img
          src={asset(project.fgImg)}
          alt={project.imgAlt}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </div>

      {/* 상태 배지 및 인터랙션 안내 */}
      <span className={"ws-status" + (project.status === "사용승인" ? " is-done" : "")}>
        {project.status}
      </span>
      <span className="ws-view" aria-hidden="true">
        Drag to tilt · View project <i>↗</i>
      </span>
    </div>
  );
}

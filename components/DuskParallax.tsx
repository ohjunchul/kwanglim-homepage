"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { asset } from "@/data/site";
import { ppCameraAt, projectLayerOffset } from "./ParallaxEngine";

/**
 * 07 Contact 마지막 장면 3D 깊이 패럴랙스 (SUMMIT dusk.html 방식).
 * - 장면 길이: 6초 · Orbit 10% (0.8deg) · Spacing 100% (1.0) · 진입 모션 없음.
 * - 하늘 배경(hero-sky.png, depth 2400) + 안개(depth 1590) + 전경 건물 누끼(hero-fg.png, depth 1060)
 *   레이어에 깊이만 주어 가만히 있어도 미세하게 입체 회전하고,
 *   마우스 이동·드래그 시 앞 건물과 뒤 하늘·한라산 능선이 서로 다르게 움직인다.
 */

const DUSK_DURATION = 6;
const DUSK_FOCAL = 1400;
const DUSK_SPACING = 1.0;
const DUSK_ORBIT = 0.8;
const DUSK_PIVOT = 1550;
const MAX_DEG = 14;
const HOVER_DEG = 4.5;
const RETURN_MS = 350;

interface DuskParallaxProps {
  children: ReactNode;
}

export default function DuskParallax({ children }: DuskParallaxProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const skyRef = useRef<HTMLDivElement | null>(null);
  const mistRef = useRef<HTMLDivElement | null>(null);
  const fgRef = useRef<HTMLDivElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
      const target = e.target as HTMLElement | null;
      if (target && target.closest("a, button")) return;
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
      const half = Math.max(160, rect.width / 2);

      if (drag && e.pointerId === drag.id) {
        dragYaw = clamp(drag.yaw0 + ((e.clientX - drag.x) / half) * 20, MAX_DEG);
        dragPitch = clamp(drag.pitch0 + ((e.clientY - drag.y) / half) * 14, MAX_DEG * 0.72);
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
      const lerp = drag ? 0.35 : 0.09;
      curYaw += (targetYaw - curYaw) * lerp;
      curPitch += (targetPitch - curPitch) * lerp;

      const rect = el.getBoundingClientRect();
      if (rect.bottom > -200 && rect.top < window.innerHeight + 200) {
        const t = reduce ? 0 : Math.max(0, (now - t0) / 1000);
        const W = Math.max(320, rect.width);
        const H = Math.max(320, rect.height);

        const cam = ppCameraAt(
          t,
          DUSK_DURATION,
          { orbit: reduce ? 0 : DUSK_ORBIT, pivot: DUSK_PIVOT },
          { yaw: curYaw, pitch: curPitch },
        );

        const pSky = projectLayerOffset(2400, DUSK_SPACING, DUSK_FOCAL, cam, W, H);
        if (skyRef.current) {
          skyRef.current.style.transform = `translate3d(${pSky.dx.toFixed(2)}px, ${pSky.dy.toFixed(2)}px, 0) scale(${(1.14 * pSky.scale).toFixed(4)})`;
        }

        const pMist = projectLayerOffset(1590, DUSK_SPACING, DUSK_FOCAL, cam, W, H);
        if (mistRef.current) {
          mistRef.current.style.transform = `translate3d(${pMist.dx.toFixed(2)}px, ${pMist.dy.toFixed(2)}px, 0)`;
        }

        const pFg = projectLayerOffset(1060, DUSK_SPACING, DUSK_FOCAL, cam, W, H);
        if (fgRef.current) {
          fgRef.current.style.transform = `translate3d(${pFg.dx.toFixed(2)}px, ${pFg.dy.toFixed(2)}px, 0) scale(${(1.14 * pFg.scale).toFixed(4)})`;
        }

        const pCopy = projectLayerOffset(860, DUSK_SPACING, DUSK_FOCAL, cam, W, H);
        if (copyRef.current) {
          copyRef.current.style.transform = `translate3d(${(pCopy.dx * 0.28).toFixed(2)}px, ${(pCopy.dy * 0.28).toFixed(2)}px, 0)`;
        }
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
  }, []);

  return (
    <section ref={sectionRef} className="contact contact-3d" id="contact">
      <div className="contact-stage" aria-hidden="true">
        <div ref={skyRef} className="contact-layer contact-layer--sky">
          <img src={asset("layers/hero-sky.png")} alt="" loading="lazy" decoding="async" />
        </div>
        <div ref={mistRef} className="contact-layer contact-layer--mist">
          <span className="mist-band mist-band--a" />
        </div>
        <div ref={fgRef} className="contact-layer contact-layer--fg">
          <img src={asset("layers/hero-fg.png")} alt="" loading="lazy" decoding="async" />
        </div>
        <div className="contact-shade" />
      </div>

      <div ref={copyRef} className="contact-inner wrap">
        {children}
      </div>
    </section>
  );
}

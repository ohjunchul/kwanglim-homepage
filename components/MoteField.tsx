"use client";

import { useEffect, useRef } from "react";

/**
 * 화면 전체에 떠다니는 미세한 입자 — SUMMIT 의 눈(snow) 캔버스를 제주 저녁 바람의
 * 먼지·소금기로 바꾼 것. 고정 캔버스(맨 뒤 z-index 0)라 모든 섹션 뒤로 흐른다.
 * 개수 = 화면 넓이 × 높이 / 16000, 아주 느리게 오른쪽으로 흐르며 사인파로 흔들린다.
 */
export default function MoteField() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const cx = cv.getContext("2d");
    if (!cx) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    type Mote = { x: number; y: number; r: number; v: number; ph: number; a: number };
    let W = 0;
    let H = 0;
    let motes: Mote[] = [];
    let raf = 0;

    const resize = () => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = Math.round(W * d);
      cv.height = Math.round(H * d);
      cx.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.max(24, Math.round((W * H) / 16000));
      motes = Array.from({ length: n }, () => {
        const r = Math.pow(Math.random(), 2) * 1.5 + 0.35;
        return {
          x: Math.random() * W,
          y: Math.random() * H,
          r,
          v: 0.06 + Math.random() * 0.18,
          ph: Math.random() * 6.28,
          a: 0.1 + r * 0.1,
        };
      });
    };

    const draw = (t: number) => {
      cx.clearRect(0, 0, W, H);
      cx.fillStyle = "#ecd3ae";
      for (const m of motes) {
        m.x += m.v;
        if (m.x > W + 4) {
          m.x = -4;
          m.y = Math.random() * H;
        }
        cx.globalAlpha = m.a;
        cx.beginPath();
        cx.arc(m.x, m.y + Math.sin(t / 2400 + m.ph) * 14, m.r, 0, 6.283);
        cx.fill();
      }
      cx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    const start = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVis = () => {
      if (document.hidden) stop();
      else start();
    };

    resize();
    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas id="motes" ref={ref} aria-hidden="true" />;
}

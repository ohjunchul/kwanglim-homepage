"use client";

/**
 * 움직이는 홈페이지 모션 공통 유틸 — SUMMIT 레퍼런스의 IntersectionObserver 리빌
 * (threshold ~.16, rootMargin 하단 −8%)을 그대로 옮긴 것.
 *  - [data-reveal]      : 아래에서 30px 떠오르며 fade (1s, cubic-bezier(.2,.7,.2,1))
 *  - [data-reveal-rise] : 아래에서 크게 솟아오름 (제목·장면 이름용)
 *  - [data-grow]        : 작게 시작해 쑥 커지며 등장 (Grow — 하늘 액자/사진 판)
 * delay 는 요소의 style `--d` 로 준다.
 */
export function initReveal(): () => void {
  if (typeof window === "undefined") return () => {};
  const root = document.documentElement;
  root.classList.add("has-js");

  const els = Array.from(
    document.querySelectorAll<HTMLElement>(
      "[data-reveal]:not(.is-in), [data-reveal-rise]:not(.is-in), [data-grow]:not(.is-in)",
    ),
  );

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || typeof IntersectionObserver === "undefined") {
    els.forEach((el) => el.classList.add("is-in"));
    return () => {};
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
    { threshold: 0.08, rootMargin: "0px 0px 10% 0px" },
  );

  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

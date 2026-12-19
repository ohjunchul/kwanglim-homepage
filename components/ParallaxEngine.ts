"use client";

/**
 * SUMMIT Layer Parallax 3D 원근 수학 엔진 (TypeScript 이식판)
 * - 원본 레퍼런스: SUMMIT/홈페이지/scenes/hero.html, peak1~3.html, dusk.html
 * - 깊이(depth), 초점거리(focal), 깊이 간격(spacing), 궤도 회전(orbit),
 *   마우스/드래그 시점(yaw, pitch)에 따라 각 레이어의 2D 화면 오프셋(x, y)과
 *   스케일(scale), 투명도(opacity)를 실시간 계산한다.
 */

export type EasingName = "linear" | "easeOut" | "easeIn" | "smooth" | "snappy" | "overshoot";

export interface LayerMotionIn {
  /** 장면 진입 후 몇 초 뒤에 시작할지 (초) */
  startsAt: number;
  /** 움직이는 시간 (초) */
  length: number;
  /** 속도 곡선 */
  easing: EasingName;
  /** 출발 X 오프셋 (px, 기준 1920 폭 비례) */
  x?: number;
  /** 출발 Y 오프셋 (px, 기준 1080 높이 비례) */
  y?: number;
  /** 출발 크기 비율 (예: 0.4 = 40%) */
  scale?: number;
  /** 출발 투명도 (0 ~ 1) */
  opacity?: number;
}

export interface LayerMotionLoop {
  startsAt?: number;
  /** 1주기 시간 (초) */
  period: number;
  easing: EasingName;
  /** 좌우 드리프트 진폭 (px, 기준 1920 폭) */
  x?: number;
  /** 상하 부유 진폭 (px, 기준 1080 높이) */
  y?: number;
}

export interface ParallaxCamera {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
}

export interface ParallaxPath {
  /** 자동 궤도 회전 각도 (deg). SUMMIT: Hero 0, Peak/Dusk 0.8 (Orbit 10%) */
  orbit: number;
  /** 회전 중심 깊이 (pivot). SUMMIT: Hero/Dusk 1550, Peak 2125 */
  pivot: number;
}

export interface ParallaxView {
  /** 좌우 시점 회전각 (deg) */
  yaw: number;
  /** 상하 시점 회전각 (deg) */
  pitch: number;
}

/** SUMMIT 원본과 동일한 이징 함수 */
export function ppEase(name: EasingName, p: number): number {
  if (!(p > 0)) return 0;
  if (p >= 1) return 1;
  const t = p;
  const r = 1 - t;
  if (name === "smooth") return t * t * (3 - 2 * t);
  if (name === "easeOut") return 1 - r * r * r;
  if (name === "easeIn") return t * t * t;
  if (name === "snappy") return 1 - r * r * r * r * r;
  if (name === "overshoot") {
    return 1 + 2.70158 * (t - 1) * (t - 1) * (t - 1) + 1.70158 * (t - 1) * (t - 1);
  }
  return t;
}

/** 레이어 사이 깊이 간격(Spacing) 적용 공식 (SUMMIT ppSpacedDepth) */
export function ppSpacedDepth(depth: number, spacing: number, depthBase = 400): number {
  return depthBase + (depth - depthBase) * spacing;
}

/** 진입(In) 모션 진행률 (0 ~ 1) */
export function ppMotionProgress(m: LayerMotionIn, timeSec: number): number {
  const dt = timeSec - (m.startsAt || 0);
  if (!(m.length > 0)) return dt >= 0 ? 1 : 0;
  if (dt <= 0) return 0;
  if (dt >= m.length) return 1;
  return dt / m.length;
}

/** 진입(In) 모션 현재 상태 계산 (k = 1 → 0 으로 수렴하며 정위치 안착) */
export function resolveMotionIn(
  m: LayerMotionIn | undefined,
  timeSec: number,
  reducedMotion: boolean,
): { x: number; y: number; scale: number; opacity: number; progress: number } {
  if (!m || reducedMotion) {
    return { x: 0, y: 0, scale: 1, opacity: 1, progress: 1 };
  }
  const p = ppMotionProgress(m, timeSec);
  const eased = ppEase(m.easing, p);
  const k = 1 - eased; // 시작 시 1, 완료 시 0
  return {
    x: (m.x || 0) * k,
    y: (m.y || 0) * k,
    scale: 1 + ((m.scale == null ? 1 : m.scale) - 1) * k,
    opacity: Math.max(0, Math.min(1, 1 + ((m.opacity == null ? 1 : m.opacity) - 1) * k)),
    progress: p,
  };
}

/** 반복(Loop Drift — seamless) 모션 계산 */
export function resolveMotionLoop(
  m: LayerMotionLoop | undefined,
  timeSec: number,
  reducedMotion: boolean,
): { x: number; y: number } {
  if (!m || reducedMotion || !(m.period > 0)) return { x: 0, y: 0 };
  const dt = timeSec - (m.startsAt || 0);
  if (dt < 0) return { x: 0, y: 0 };
  const p = (dt / m.period) % 1;
  // seamless 왕복 곡선 (0 -> 1 -> 0)
  const one = p < 0.5 ? ppEase(m.easing, p * 2) : 1 - ppEase(m.easing, p * 2 - 1);
  // 중앙 기준 좌우 대칭 이동 (-0.5 ~ +0.5)
  const centered = one - 0.5;
  return {
    x: (m.x || 0) * centered * 2,
    y: (m.y || 0) * centered * 2,
  };
}

/**
 * SUMMIT ppCameraAt 기반 카메라 위치·각도 계산.
 * orbit(자동 유영)과 view(마우스/드래그 회전)를 결합한다.
 */
export function ppCameraAt(
  timeSec: number,
  duration: number,
  path: ParallaxPath,
  view: ParallaxView,
): ParallaxCamera {
  const theta = 2 * Math.PI * (duration > 0 ? (timeSec % duration) / duration : 0);
  let camYaw = 0;
  if (path.orbit) {
    const a = (-path.orbit * Math.cos(theta) * Math.PI) / 180;
    camYaw -= a;
  }
  const yaw = camYaw + ((view.yaw || 0) * Math.PI) / 180;
  const pitch = (-(view.pitch || 0) * Math.PI) / 180;
  const d = path.pivot;
  return {
    x: -d * Math.sin(yaw),
    y: d * Math.cos(yaw) * Math.sin(pitch),
    z: path.pivot - d * Math.cos(yaw) * Math.cos(pitch),
    yaw,
    pitch,
  };
}

/**
 * 특정 깊이(depth) 레이어가 카메라 시점(cam)에서 화면상 어느 위치로 투영되는지 계산.
 * - depth > pivot(먼 하늘)과 depth < pivot(가까운 건물 전경)이 서로 반대 방향으로 어긋난다.
 * - 반환값 dx, dy는 stage 폭/높이(px) 기준의 실제 화면 이동량이다.
 */
export function projectLayerOffset(
  depth: number,
  spacing: number,
  focal: number,
  cam: ParallaxCamera,
  stageW: number,
  stageH: number,
  depthBase = 400,
): { dx: number; dy: number; scale: number } {
  const z = ppSpacedDepth(depth, spacing, depthBase);
  // 카메라 좌표계로 레이어 중심(0, 0, z) 변환
  const x0 = -cam.x;
  const y0 = -cam.y;
  const z0 = z - cam.z;

  const cp = Math.cos(cam.pitch);
  const sp = Math.sin(cam.pitch);
  const cyw = Math.cos(cam.yaw);
  const syw = Math.sin(cam.yaw);

  const y1 = y0 * cp + z0 * sp;
  const z1 = -y0 * sp + z0 * cp;
  const X = x0 * cyw - z1 * syw;
  const Z = Math.max(80, x0 * syw + z1 * cyw);

  // 기준 1920x1080 투영을 현재 스테이지 픽셀 크기로 비례 환산
  const scaleX = stageW / 1920;
  const scaleY = stageH / 1080;
  const dx = ((focal * X) / Z) * scaleX;
  const dy = ((focal * y1) / Z) * scaleY;
  // 깊이에 따른 미세 원근 배율
  const perspScale = Math.max(0.85, Math.min(1.2, z / Z));

  return { dx, dy, scale: perspScale };
}

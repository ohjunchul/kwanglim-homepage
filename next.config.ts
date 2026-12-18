import type { NextConfig } from "next";

/**
 * GitHub Pages 정적 배포용 설정.
 * - `output: "export"` → `out/` 폴더에 정적 HTML/CSS/JS 생성
 * - 프로젝트 페이지(https://ohjunchul.github.io/kwanglim-homepage/)는 `basePath` 가 필요하다.
 *   GitHub Actions 에서 `NEXT_PUBLIC_BASE_PATH` 로 넘겨 주며, 로컬 빌드는 빈 값(루트)이다.
 * - 이미지 최적화 서버가 없으므로 `images.unoptimized: true`
 */
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  basePath,
  assetPrefix: basePath || undefined,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;

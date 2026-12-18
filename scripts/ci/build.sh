#!/usr/bin/env bash
# GitHub Actions 빌드 단계 — deploy-and-sync.yml 에서 호출한다.
#   1) 의존성 설치  2) 공개 RSS 인사이트 수집  3) 변경 시 커밋  4) Next.js 정적 export(./out)
set -euo pipefail

npm ci

# 공개 RSS 피드 수집 (일부 피드 실패는 경고 후 계속 — 전체 실패 시 기존 insights.json 유지)
node scripts/fetch-insights.mjs || echo "[warn] fetch-insights failed; keeping existing src/data/insights.json"

# insights.json 이 바뀌었으면 커밋·푸시 (GITHUB_ACTIONS 안에서만)
if [ -n "${GITHUB_ACTIONS:-}" ] && [ -n "$(git status --porcelain src/data/insights.json)" ]; then
  git config user.name "github-actions[bot]"
  git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
  git add src/data/insights.json
  git commit -m "chore: refresh insights feed [skip ci]"
  git push
  echo "[ci] insights.json updated and committed."
else
  echo "[ci] insights.json unchanged."
fi

# 정적 export → ./out (NEXT_PUBLIC_BASE_PATH 는 workflow 의 env 로 전달된다)
NEXT_TELEMETRY_DISABLED=1 npm run build

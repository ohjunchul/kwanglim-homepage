# 광림건축사사무소 홈페이지 — Kwanglim Architects

제주 기반 건축설계·감리 사무소 **광림건축사사무소**의 공식 홈페이지입니다.
현무암 차콜 · 웜 스톤 · 화이트의 교차 배치와 Instrument Serif 에디토리얼 타이포그래피, 실사풍 건축 이미지로 만든 Next.js 15 정적 사이트를
**GitHub Pages(무료)** 에 배포하고, 공개 매체의 건축·AI 기사를 **매일 자동 수집**합니다.

- 라이브: <https://ohjunchul.github.io/kwanglim-homepage/>
- 저장소: <https://github.com/ohjunchul/kwanglim-homepage>

---

## 구성

```
app/                    layout.tsx · page.tsx · globals.css · icon.svg
components/             Site.tsx (전체 화면 + 인터랙션) · Insights.tsx (인사이트)
data/site.ts            프로젝트·분야·사무소·공정·연락처 (편집 가능한 사이트 데이터)
scripts/fetch-insights.mjs   공개 RSS/Atom 수집기 (Node 22 내장 fetch, 의존성 0개)
scripts/ci/build.sh          GitHub Actions 빌드 단계 (npm ci → 수집 → 커밋 → next build)
src/data/insights.json       자동 생성되는 최신 기사 목록
src/data/seminar-notes.json  세미나 요약 노트 슬롯 (수동 편집)
.github/workflows/deploy-and-sync.yml  매일 수집 → 커밋 → 정적 빌드 → GitHub Pages 배포
public/                 정적 파일 (.nojekyll · images/ 실사풍 건축 이미지 5장)
```

## Insights · Architecture & AI

- **수집 매체 (공개 피드, API 키 없음)**
  - ArchDaily — <https://www.archdaily.com/rss>
  - Dezeen — <https://www.dezeen.com/feed/>
  - McNeel · Rhino Blog — <https://blog.rhino3d.com/feeds/posts/default>
  - AEC Magazine — <https://aecmag.com/feed/>
  - designboom — <https://www.designboom.com/feed/>
- **저장 항목**: 제목 · 발행일 · 매체명 · 짧은 발췌(≤ 180자) · 원문 URL · 태그
- **저작권 원칙**: 기사 전문은 저장하거나 공개 페이지에 복제하지 않습니다. 모든 기사는 원문 링크로 연결됩니다.
- **유료 매체(DETAIL 등)**: 원문을 옮기지 않고, 세미나에서 읽은 내용의 요약과 사무소 코멘트만
  `src/data/seminar-notes.json` 에 수동으로 올립니다.
- **수집 주기**: GitHub Actions가 매일 05:00 KST(20:00 UTC)에 실행 + `main` push + 수동 실행(`workflow_dispatch`).
  `insights.json` 이 바뀐 경우에만 커밋합니다.

### 직접 실행하기

```bash
npm ci
node scripts/fetch-insights.mjs        # = npm run fetch:insights
```

## 로컬 실행

```bash
npm ci
npm run dev        # http://localhost:3000
npm run build      # 정적 export → ./out
```

GitHub Pages 프로젝트 페이지는 `basePath` 가 필요합니다. 로컬에서 배포와 같은 경로로 확인하려면:

```bash
NEXT_PUBLIC_BASE_PATH=/kwanglim-homepage npm run build
```

## 배포 (GitHub Pages, 무료)

`.github/workflows/deploy-and-sync.yml` 이 다음을 수행합니다 (빌드 단계는 `scripts/ci/build.sh`).

1. `main` push / 매일 05:00 KST 스케줄(`0 20 * * *`) / 수동 실행(`workflow_dispatch`)
2. `actions/configure-pages` 로 base path 확인 → `scripts/ci/build.sh` 실행
   (npm ci → `node scripts/fetch-insights.mjs` → `insights.json` 변경 시에만 자동 커밋 → `next build` 정적 export)
3. `actions/upload-pages-artifact` → `actions/deploy-pages` 로 배포

> 저장소 **Settings → Pages → Build and deployment → Source** 는 `GitHub Actions` 입니다.
> 로컬에서 workflow 파일을 직접 고쳐 push 하려면 GitHub App의 `workflows` 권한이 필요합니다. 막히면 GitHub 웹의 `.github/workflows/deploy-and-sync.yml` 편집 화면에서 수정하세요.

## 개인정보 처리

공개 사이트에는 개인 휴대전화·개인 이메일·상세 필지번호 같은 민감 정보를 싣지 않습니다.
연락처 자리에는 일반 안내만 두었습니다: `제주특별자치도 제주시 · 서귀포시` · `제주특별자치도-건축사 사무소-1134`.
공개할 연락처가 정해지면 `data/site.ts` 의 `contact`, `components/Site.tsx` 의 `menu-foot` · `footer` 를 수정하면 됩니다.

## 검증

- `npm run build` (Next.js 15 정적 export) 통과
- GitHub Actions `Deploy to GitHub Pages & Sync Insights` 성공 후 라이브 URL 화면 확인
- 데스크톱 1440×900 / 모바일 390×844 렌더 확인, 콘솔 오류 0

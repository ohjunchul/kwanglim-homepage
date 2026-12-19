# 광림건축사사무소 홈페이지 — Kwanglim Architects

제주 기반 건축설계·감리 사무소 **광림건축사사무소**의 공식 홈페이지입니다.
현무암 딥 차콜 한 색 바탕 위에 Instrument Serif 에디토리얼 타이포그래피와 실사풍 건축 이미지를 얹고,
**SUMMIT 레퍼런스(AI 101 · 움직이는 홈페이지)** 의 장면·레이어 패럴랙스·스크롤 모션 어휘를 옮긴
Next.js 15 정적 사이트를 **GitHub Pages(무료)** 에 배포하고, 공개 매체의 건축·AI 기사를 **매일 자동 수집**합니다.

- 라이브: <https://ohjunchul.github.io/kwanglim-homepage/>
- 저장소: <https://github.com/ohjunchul/kwanglim-homepage>

---

## 구성

```
app/                    layout.tsx · page.tsx · globals.css · icon.svg
components/             Site.tsx (전체 장면 + 인터랙션) · Insights.tsx (인사이트)
                        MoteField.tsx (화면 전체를 흐르는 미세 입자 캔버스)
                        motion-utils.ts (IntersectionObserver 리빌 공통)
data/site.ts            프로젝트·분야·사무소·공정·연락처 (편집 가능한 사이트 데이터)
scripts/fetch-insights.mjs   공개 RSS/Atom 수집기 (Node 22 내장 fetch, 의존성 0개)
scripts/ci/build.sh          GitHub Actions 빌드 단계 (npm ci → 수집 → 커밋 → next build)
src/data/insights.json       자동 생성되는 최신 기사 목록
src/data/seminar-notes.json  세미나 요약 노트 슬롯 (수동 편집)
.github/workflows/deploy-and-sync.yml  매일 수집 → 커밋 → 정적 빌드 → GitHub Pages 배포
public/                 정적 파일 (.nojekyll · images/ 실사풍 건축 이미지 5장)
```

## 움직이는 홈페이지 (v3 모션 시스템)

SUMMIT 템플릿의 레퍼런스 모션값을 광림의 언어로 옮겼습니다 (비용 0원, 외부 라이브러리 없음).

| 장치 | 구현 | 레퍼런스 값 |
|---|---|---|
| 히어로 장면 | 풀블리드 사진 + 미스트·글로우·안개 레이어. 제목 `Kwanglim` 이 아래에서 솟아오름 | Rise Y 450 · 1.6s · easeOut · 0.3s 지연 · opacity 0% |
| 히어로 등장 순서 | 상단 로고·메뉴 → 제목 → 한글 문장·영문 → 하단 사실·Scroll | Fade 1s easeOut, 1.6s / 1.8s / 2.0s 지연 |
| 레이어 패럴랙스 | 마우스를 따라 사진·안개·글로우·제목·하단이 깊이별로 다르게 이동. 드래그하면 더 밀리고 놓으면 돌아옴 | View drag · near 0.25 · return 0.35s |
| Loop | 배경 천천히 확대·이동, 안개 좌우 흐름, 글로우 숨쉬기, 화면 전체 입자 캔버스, 도구 띠 마퀴 | Loop Drift 20% · seamless |
| 상단 메뉴 | 첫 화면을 72% 지나면 위에서 내려오며 나타남 (blur 유리 + 헤어라인) | Nav appear after 0.8×hero, blur 18px |
| 리빌 | 스크롤 진입 시 아래에서 30px 떠오름(1s, cubic-bezier(.2,.7,.2,1)), 큰 제목·이름은 90px 솟아오름, 사진 판은 58%→100% 커지며 등장 | Reveal Y30 · Grow scale 40% · Out |
| 대표작 장면 | 프로젝트 5개가 16:9 무대(한 화면에 맞춘 폭)와 이름·스펙으로 이어지는 스크롤 장면. 사진은 스크롤에 따라 패럴랙스, 이름은 사진 판 아래 끝을 물고 올라옴, 좌우 번갈아 배치 | Peak stage + pk-info(−1.6vw) + flip |
| 공정 5단계 | 스크롤 진행에 따라 상단 액센트 선이 그어짐 | `--sp` 진행률 |
| 인터랙션 | 분야·상태 필터, 프로젝트 드로어(이전·다음·ESC), 풀스크린 메뉴(링크 스태거), 인사이트 태그 필터·더 보기, 강조 태그 클릭 필터 | 유지 |
| 마지막 장면 | Contact 풀블리드 패럴랙스 + 큰 제목·연락처 표·각진 버튼 + 밑줄 링크 | Expedition 장면 |
| 접근성 | `prefers-reduced-motion` 이면 모든 모션 정지·콘텐츠 그대로 노출 | — |

바탕은 `#0c0b0a` 한 색, 글자는 `#f3efe6`, 포인트는 `#d8b287`(저녁 빛 앰버)입니다.
글자 크기는 제목·큰 숫자·본문·라벨 네 단계로만 씁니다.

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

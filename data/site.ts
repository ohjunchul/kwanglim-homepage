// 광림건축사사무소 홈페이지 — 사이트 데이터 (프로젝트·분야·공정·연락처).
// 공개용: 개인 연락처·상세 필지번호는 일반 안내로만 표기합니다.

// 정적 이미지 경로 — GitHub Pages 프로젝트 페이지(basePath)에서도 동작하도록 접두사를 붙인다.
const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
export const asset = (file: string) => `${BASE_PATH}/images/${file}`;

export const heroImage = "hero-jeju.png";
export const labImage = "lab-atelier.png";

export type Project = {
  id: string;
  name: string;
  desc: string;
  field: string;
  year: string;
  status: string;
  disc: string[];
  meta: string;
  body: string;
  spec: string[][];
  img: string;
  frameImg: string;
  fgImg: string;
  imgAlt: string;
};

export type Discipline = { en: string; ko: string; body: string };

export const hero =
  "광림건축사사무소는 제주에서 대지와 구조, 사람의 생활을 읽고 오래 남는 건축을 설계합니다.";

export const heroLines: string[] = ["광림건축사사무소는 제주에서", "대지와 구조, 사람의 생활을 읽고", "오래 남는 건축을 설계합니다."];

export const projects: Project[] = [
  {
    id: "w1",
    img: "project-doryeon.png",
    frameImg: "layers/work-w1-frame.png",
    fgImg: "layers/work-w1-fg.png",
    imgAlt: "제주 돌담과 마당을 품은 2층 모던 단독주택",
    name: "도련일동 단독주택",
    desc: "설계부터 사용승인까지 직접 수행",
    field: "Architecture, Residential",
    year: "2025–2026",
    status: "사용승인",
    disc: ["architecture", "residential"],
    meta: "제주시 도련일동 · 단독주택 · 2026.11 사용승인",
    body: "도련일동 대지에 신축한 단독주택입니다. 대지 조건과 건축법 검토에서 출발해 계획설계와 인허가, 실시설계까지 사무소에서 직접 수행하고 2026년 11월 사용승인을 마쳤습니다. 인허가 도서와 설계 도면을 같은 기준으로 관리해 시공 단계의 해석 차이를 줄였습니다.",
    spec: [
      ["위치", "제주시 도련일동"],
      ["용도", "단독주택"],
      ["수행", "계획설계 · 인허가 · 실시설계"],
      ["상태", "2026.11 사용승인"],
    ],
  },
  {
    id: "w2",
    img: "project-seoho.png",
    frameImg: "layers/work-w2-frame.png",
    fgImg: "layers/work-w2-fg.png",
    imgAlt: "수평 처마와 목재 루버, 중정을 품은 제주 다세대주택",
    name: "서호동 다세대주택",
    desc: "세 필지에 걸친 3개동 도시형 생활주택",
    field: "Architecture, Multi-Family Housing",
    year: "2025–2026",
    status: "진행",
    disc: ["architecture", "multi"],
    meta: "서귀포시 서호동 · 도시형 생활주택 · 설계 진행",
    body: "인접한 필지에 걸친 3개동 규모의 도시형 생활주택입니다. 대지 경계와 일조·주차 조건을 파라미터로 두고 배치안을 반복 검토했으며, Rhino · Grasshopper 모델과 DXF 산출물로 계획안과 인허가 도서를 함께 관리했습니다.",
    spec: [
      ["위치", "서귀포시 서호동"],
      ["용도", "다세대주택(도시형 생활주택)"],
      ["규모", "3개동"],
      ["수행", "계획설계 · 배치 검토 · BIM 모델링"],
      ["상태", "설계 진행"],
    ],
  },
  {
    id: "w3",
    img: "hero-jeju.png",
    frameImg: "layers/work-w3-frame.png",
    fgImg: "layers/work-w3-fg.png",
    imgAlt: "현무암과 노출 콘크리트, 황혼의 간접 조명이 어우러진 제주 주택",
    name: "동홍동 다세대주택",
    desc: "세대 구성과 주차를 함께 검토한 신축 설계",
    field: "Architecture, Multi-Family Housing",
    year: "2026",
    status: "설계중",
    disc: ["architecture", "multi"],
    meta: "서귀포시 동홍동 · 다세대주택 · 설계 중",
    body: "동홍동 대지에 계획한 다세대주택 신축 설계입니다. 세대 구성과 주차 계획, 인허가 기준을 함께 검토하며 도서를 정리했습니다. 층별 단면과 이격 거리를 먼저 확정해 평면 변수를 줄이는 방식으로 진행했습니다.",
    spec: [
      ["위치", "서귀포시 동홍동"],
      ["용도", "다세대주택"],
      ["수행", "설계"],
      ["상태", "설계 중"],
    ],
  },
  {
    id: "w4",
    img: "project-cheongdam.png",
    frameImg: "layers/work-w4-frame.png",
    fgImg: "layers/work-w4-fg.png",
    imgAlt: "구조가 드러난 미니멀 근린생활시설 1층 로비와 파사드",
    name: "청담동 근린·주거 리모델링",
    desc: "기존 구조를 BIM 모델로 옮겨 가능 범위를 확인",
    field: "Architecture, Renovation",
    year: "2026",
    status: "검토",
    disc: ["architecture"],
    meta: "서울시 강남구 청담동 · 근린생활시설 · 주거 · 검토",
    body: "청담동 근린생활시설과 주거의 리모델링 검토입니다. 기존 구조를 BIM 모델로 옮겨 증축과 용도 변경의 가능 범위를 확인하고, 구조 검토 결과를 설계안에 반영했습니다. 기둥과 보의 위치를 기준으로 새 평면의 제약을 먼저 정리했습니다.",
    spec: [
      ["위치", "서울시 강남구 청담동"],
      ["용도", "근린생활시설 · 주거"],
      ["수행", "BIM 모델 · 구조 검토"],
      ["상태", "검토"],
    ],
  },
  {
    id: "w5",
    img: "lab-atelier.png",
    frameImg: "layers/work-w5-frame.png",
    fgImg: "layers/work-w5-fg.png",
    imgAlt: "우드 테이블 위 1:50 백색 건축 모형과 도면, 노트북이 놓인 제주 스튜디오",
    name: "Rhino 9 · Grasshopper 세미나",
    desc: "건축사 대상 실무 세미나와 설계 자동화 연구",
    field: "Computational Design, Research",
    year: "2026",
    status: "연구",
    disc: ["bim", "ai"],
    meta: "제주 · 건축사 대상 · 세미나 · 워크숍",
    body: "건축사 대상 Rhino 9 · Grasshopper 실무 세미나와 워크숍을 진행하고, 사무소 실무에 쓰이는 설계 자동화 도구를 직접 개발합니다. 파라메트릭 배치, 물량 산출, 반복 검토를 그래스하퍼 정의로 옮기는 작업을 연구합니다.",
    spec: [
      ["대상", "건축사 · 실무자"],
      ["형식", "세미나 · 워크숍"],
      ["주제", "Rhino 9 · Grasshopper 실무"],
      ["연구", "설계 자동화 · 자체 도구 개발"],
    ],
  },
];

export const band: string[] = ["w2", "w4", "w1", "w3", "w5"];
export const bandStart = 2;

export const disciplines: Discipline[] = [
  {
    en: "Architecture",
    ko: "건축설계",
    body: "단독주택에서 공동주거, 근린시설까지. 대지 조건과 법규를 먼저 읽고 계획과 인허가, 실시설계 도서를 같은 기준으로 정리합니다. 결정의 근거를 도면과 문서에 함께 남깁니다.",
  },
  {
    en: "Multi-Family Housing",
    ko: "공동주거",
    body: "다세대·도시형 생활주택의 배치와 세대 구성, 주차 계획. 일조와 이격, 조례 기준을 파라미터로 두고 대안을 비교해 가장 나은 배치를 고릅니다.",
  },
  {
    en: "Public & Cultural",
    ko: "공공·문화",
    body: "공공건축과 문화시설의 설계공모와 계획 검토. 여러 사람이 함께 쓰는 공간의 동선과 마당, 머무는 자리를 설계합니다.",
  },
  {
    en: "BIM & Computational Design",
    ko: "BIM·컴퓨테이션",
    body: "Rhino 9 · Grasshopper로 형태와 규칙을 먼저 정의하고, BIM 모델에서 물량·간섭·층고를 확인합니다. 도면을 그리기 전에 검토를 끝내는 방식입니다.",
  },
  {
    en: "AI Structural Workflow",
    ko: "구조·AI 워크플로",
    body: "구조 해석과 법규 검토를 자동화 도구로 옮겨 반복 검토 시간을 줄이고, 판단의 근거를 남깁니다. 자체 개발한 도구를 실무에 바로 적용합니다.",
  },
];

export const fields: [string, string][] = [
  ["all", "All Disciplines"],
  ["architecture", "Architecture"],
  ["multi", "Multi-Family Housing"],
  ["public", "Public & Cultural"],
  ["bim", "BIM & Computational Design"],
  ["ai", "AI Structural Workflow"],
];
export const statuses: [string, string][] = [
  ["all", "All Statuses"],
  ["사용승인", "사용승인"],
  ["진행", "진행"],
  ["설계중", "설계중"],
  ["검토", "검토"],
  ["연구", "연구"],
];

export const processSteps: [string, string, string][] = [
  ["01", "상담 · 현황 분석", "대지와 건축 유형, 예산과 일정을 확인하고 법규·인허가 조건을 정리합니다."],
  ["02", "계획 설계", "배치와 규모, 평면 구성을 대안으로 비교하고 방향을 확정합니다."],
  ["03", "인허가 · 건축신고", "건축허가·신고 도서를 작성하고 관련 부서 협의를 진행합니다."],
  ["04", "실시설계 · BIM", "시공 가능한 도면과 상세를 작성하고, 모델로 간섭과 물량을 확인합니다."],
  ["05", "감리 · 준공", "시공 과정에서 설계 의도를 확인하고 준공 도서를 정리합니다."],
];
export const practice: [string, string][] = [
  ["상호", "광림건축사사무소"],
  ["영문", "Kwanglim Architects"],
  ["대표", "오준철 건축사"],
  ["등록", "제주특별자치도-건축사 사무소-1134"],
  ["지역", "제주특별자치도 제주시 · 서귀포시"],
];
export const lab: [string, string, string][] = [
  ["01", "Rhino 9 · Grasshopper", "형태를 만드는 단계부터 규칙을 정의해, 대안 비교와 반복 수정을 도면 작업보다 먼저 끝냅니다."],
  ["02", "BIM 모델링", "계획안과 실시설계 도서를 같은 모델에서 관리합니다. 물량과 간섭, 층고를 모델 기준으로 확인합니다."],
  ["03", "구조 · 법규 검토", "대지 조건과 법규를 파라미터로 두고 배치·규모·주차를 검토합니다. 결과를 설계 판단의 근거로 남깁니다."],
  ["04", "자체 도구 개발", "GH 런처, 매스 검토 계산기처럼 실무에 필요한 도구를 직접 만들어 반복 작업 시간을 줄입니다."],
];
export const contact: [string, string][] = [
  ["상호", "광림건축사사무소"],
  ["사무소", "제주특별자치도 제주시 · 서귀포시"],
  ["등록", "제주특별자치도-건축사 사무소-1134"],
  ["문의", "공개 연락처 준비 중"],
];
export const menu: [string, string, string][] = [
  ["#projects", "Projects", "프로젝트"],
  ["#disciplines", "Disciplines", "분야"],
  ["#lab", "BIM & AI Lab", "연구"],
  ["#studio", "Studio", "사무소"],
  ["#insights", "Insights", "인사이트"],
  ["#contact", "Contact", "문의"],
];

export const byId = (id: string) => projects.find((p) => p.id === id)!;

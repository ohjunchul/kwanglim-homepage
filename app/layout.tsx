import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "광림건축사사무소 | Kwanglim Architects",
  description:
    "제주 기반 건축설계·감리 사무소. 단독주택, 공동주거, 근린시설의 설계와 인허가를 직접 수행합니다. Rhino 9 · Grasshopper · BIM 기반 디지털 설계와 Architecture & AI Insights.",
  keywords: [
    "광림건축사사무소",
    "제주 건축사",
    "제주 건축설계",
    "단독주택 설계",
    "다세대주택",
    "BIM",
    "Grasshopper",
    "AI",
    "건축 인사이트",
  ],
  openGraph: {
    title: "광림건축사사무소 | Kwanglim Architects",
    description: "제주에서 설계·인허가·감리를 직접 수행하는 건축사사무소.",
    type: "website",
    locale: "ko_KR",
  },
};

export const viewport: Viewport = {
  themeColor: "#141413",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600&family=Noto+Sans+KR:wght@300;400;500;600;700&family=Noto+Serif+KR:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

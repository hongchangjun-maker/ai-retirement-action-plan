import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3001";
  const protocol = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const base = new URL(`${protocol}://${host}`);

  return {
    metadataBase: base,
    title: "AI 은퇴 실행계획 | 나의 AI 은퇴 마스터플랜",
    description:
      "경험을 AI 서비스로 바꾸고, 고객·수익·자동화·은퇴 조건까지 20단계로 완성하는 실행형 플래너",
    openGraph: {
      title: "나는 AI를 믿고 은퇴한다",
      description: "막연한 은퇴 희망을 오늘 실행할 수 있는 12개월 계획으로",
      type: "website",
      images: [new URL("/og.png", base).toString()],
    },
    twitter: {
      card: "summary_large_image",
      title: "나는 AI를 믿고 은퇴한다",
      description: "AI 서비스와 자동화 수익을 설계하는 20단계 실행 플래너",
      images: [new URL("/og.png", base).toString()],
    },
    icons: { icon: "/brand-mark.svg" },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}

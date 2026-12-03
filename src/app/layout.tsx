import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP, Noto_Sans } from "next/font/google";
import { AuthProvider } from "@/lib/auth/AuthContext";
import { SITE_SHARE_IMAGE } from "@/lib/metadata";
import "./globals.css";

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  weight: ["700"],
});

export const metadata: Metadata = {
  // Base of the share image URLs. When unset, Next.js uses localhost in development
  // and the deployment's own URL on Vercel.
  metadataBase: process.env.NEXT_PUBLIC_APP_URL
    ? new URL(process.env.NEXT_PUBLIC_APP_URL)
    : undefined,
  title: "VanBase",
  description: "VanBaseで最新の賃貸・仕事・売買情報をチェック",
  openGraph: {
    siteName: "VanBase",
    images: [SITE_SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
  },
  // A portfolio demo with made-up posts: keep it out of search results
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body
        className={`${notoSansJP.variable} ${notoSans.variable} antialiased`}
      >
        <p className="bg-gray-900 px-4 py-1.5 text-center text-xs text-white">
          ポートフォリオ用のデモサイトです（投稿はすべて架空のものです）
        </p>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}

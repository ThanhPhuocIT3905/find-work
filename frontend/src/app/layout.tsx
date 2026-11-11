import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { QueryProvider } from "@/providers/QueryProvider";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "sonner";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AssistantWidget } from "@/components/assistant/AssistantWidget";
import { LanguageProvider } from "@/context/LanguageContext";

// Navbar đọc pathname và phiên đăng nhập liệu runtime; cho phép route chờ dữ liệu
// thay vì ép prerender toàn bộ layout.

export const metadata: Metadata = {
  title: {
    default: "FindWork - Việc làm, tuyển dụng & cẩm nang nghề nghiệp",
    template: "%s | FindWork",
  },
  description:
    "Tìm việc làm phù hợp, kết nối với nhà tuyển dụng hàng đầu và trau dồi kỹ năng nghề nghiệp trên FindWork.",
  icons: [
    {
      rel: "icon",
      type: "image/svg+xml",
      url: "/favicon.svg",
      sizes: "any",
    },
    {
      rel: "icon",
      type: "image/png",
      url: "/favicon-32x32.png",
      sizes: "32x32",
    },
    {
      rel: "icon",
      type: "image/png",
      url: "/favicon-16x16.png",
      sizes: "16x16",
    },
    {
      rel: "icon",
      type: "image/png",
      url: "/favicon-48x48.png",
      sizes: "48x48",
    },
    {
      rel: "apple-touch-icon",
      type: "image/png",
      url: "/apple-touch-icon-180x180.png",
      sizes: "180x180",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col bg-canvas pb-[calc(49px+env(safe-area-inset-bottom))] text-ink antialiased lg:pb-0">
        <QueryProvider>
          <AuthProvider>
            <LanguageProvider>
              <Suspense
                fallback={
                  <div
                    className="h-[58px] border-b border-line bg-white"
                    aria-hidden
                  />
                }
              >
                <Navbar />
              </Suspense>
              <main className="flex-1">{children}</main>
              <Footer />
              <Toaster position="top-right" richColors />
              <AssistantWidget />
            </LanguageProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}

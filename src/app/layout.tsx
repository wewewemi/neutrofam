import type { Metadata, Viewport } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";
import localFont from "next/font/local";

const vazirmatn = localFont({
  src: "../../public/fonts/Vazirmatn.woff2",
  display: "swap",
  variable: "--font-vazirmatn",
});

export const metadata: Metadata = {
  title: {
    default: "نوتروفام | مرجع تخصصی مواد اولیه شیمیایی و صنعتی",
    template: "%s | نوتروفام NEUTROFAM",
  },
  description:
    "نوتروفام (NEUTROFAM) — فروشگاه تخصصی مواد اولیه شیمیایی، صنعتی، شوینده، آرایشی و بهداشتی برای کارخانه‌ها، کارگاه‌ها، آزمایشگاه‌ها و کسب‌وکارها. شیمی در پسِ نوآوری.",
  keywords: [
    "نوتروفام",
    "مواد اولیه شیمیایی",
    "مواد شیمیایی صنعتی",
    "مواد اولیه شوینده",
    "سورفکتانت",
    "مواد اولیه آرایشی",
    "خرید مواد شیمیایی",
    "NEUTROFAM",
  ],
  authors: [{ name: "NEUTROFAM" }],
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png",
  },
  openGraph: {
    title: "نوتروفام | شیمی در پسِ نوآوری",
    description:
      "تأمین مواد اولیه شیمیایی، صنعتی، شوینده و بهداشتی برای تولیدکنندگان و کسب‌وکارها",
    siteName: "NEUTROFAM نوتروفام",
    type: "website",
    locale: "fa_IR",
  },
  twitter: {
    card: "summary_large_image",
    title: "نوتروفام | شیمی در پسِ نوآوری",
    description: "مرجع تخصصی مواد اولیه شیمیایی و صنعتی",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#102A43",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body
        className={`${vazirmatn.variable} antialiased bg-background text-foreground font-sans`}
      >
        {children}
      </body>
    </html>
  );
}

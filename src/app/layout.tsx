import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ToolVerse — Free Online Tools | Word Counter, Password Generator, JSON Formatter & More",
  description:
    "15+ free online tools: Word Counter, Password Generator, JSON Formatter, Base64 Encoder, BMI Calculator, Unit Converter, Age Calculator, Color Converter, and more. 100% free, no sign-up, privacy-first. All tools work in your browser.",
  keywords: [
    "free online tools",
    "word counter",
    "password generator",
    "json formatter",
    "base64 encoder",
    "bmi calculator",
    "unit converter",
    "age calculator",
    "case converter",
    "color converter",
    "url encoder",
    "hash generator",
    "uuid generator",
    "lorem ipsum generator",
    "percentage calculator",
    "discount calculator",
    "online tools",
    "web tools",
    "developer tools",
    "text tools",
  ],
  authors: [{ name: "Sheri" }],
  creator: "Sheri",
  publisher: "Sheri",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "ToolVerse — Free Online Tools for Everyone",
    description:
      "60+ free online tools: Word Counter, Password Generator, JSON Formatter, BMI Calculator, EMI Calculator, Mortgage Calculator, and more. No sign-up, privacy-first.",
    siteName: "ToolVerse",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "ToolVerse — Free Online Tools for Everyone",
    description:
      "60+ free online tools: Word Counter, Password Generator, JSON Formatter, BMI Calculator, EMI Calculator, and more. No sign-up required.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "ToolVerse",
              description: "Free online tools for everyone. 60+ tools including word counter, password generator, JSON formatter, BMI calculator, EMI calculator, mortgage calculator, QR code generator, and more.",
              applicationCategory: "UtilityApplication",
              operatingSystem: "All",
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
              },
              author: {
                "@type": "Person",
                name: "Sheri",
              },
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "Are these online tools free to use?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Yes, all tools on ToolVerse are 100% free to use with no sign-up required. There are no hidden charges, premium tiers, or usage limits.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Is my data safe when using these tools?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Absolutely. All tools process data directly in your browser. No data is sent to any server. Your text, passwords, and calculations stay completely private on your device.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Do these tools work on mobile devices?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Yes! ToolVerse is fully responsive and works perfectly on smartphones, tablets, and desktop computers. All tools are optimized for touch interfaces.",
                  },
                },
                {
                  "@type": "Question",
                  name: "What tools are available on ToolVerse?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "ToolVerse offers 60+ free online tools across 9 categories including Text Tools (word counter, case converter, grammar checker), Developer Tools (JSON formatter, regex tester, JWT decoder), CSS & Design Tools (gradient generator, box shadow generator), Generator Tools (password generator, QR code generator), SEO Tools (meta tag generator, sitemap generator), Image Tools (compressor, cropper, converter), Calculator Tools (BMI, EMI, mortgage, compound interest), Security Tools (password strength checker, IP lookup), and Productivity Tools (Pomodoro timer, to-do list, whiteboard).",
                  },
                },
              ],
            }),
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}

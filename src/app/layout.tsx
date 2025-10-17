import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";

import { Providers } from "@/app/providers";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Book AuthorAI Studio",
  description:
    "Transform high-level concepts into beautifully written books with OpenAI Agents and ChatKit.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialThemeScript = `
    (function() {
      try {
        var storageKey = 'author-theme';
        var stored = window.localStorage.getItem(storageKey);
        var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        var theme = stored === 'light' || stored === 'dark' ? stored : (prefersDark ? 'dark' : 'light');
        document.documentElement.dataset.theme = theme;
        document.documentElement.classList.toggle('dark', theme === 'dark');
      } catch (error) {
        document.documentElement.dataset.theme = 'light';
      }
    })();
  `;

  return (
    <html lang="en" data-theme="light">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Script id="initial-theme" strategy="beforeInteractive">
          {initialThemeScript}
        </Script>
        <Script id="crypto-randomuuid-polyfill" strategy="beforeInteractive">
          {`
            (function(){
              if (typeof window === 'undefined') { return; }
              const cryptoObj = window.crypto || window.msCrypto;
              if (!cryptoObj) { return; }
              if (typeof cryptoObj.randomUUID === 'function') { return; }
              function byteToHex(byte) {
                return (byte + 0x100).toString(16).slice(1);
              }
              cryptoObj.randomUUID = function randomUUID() {
                if (cryptoObj.getRandomValues) {
                  const bytes = new Uint8Array(16);
                  cryptoObj.getRandomValues(bytes);
                  bytes[6] = (bytes[6] & 0x0f) | 0x40;
                  bytes[8] = (bytes[8] & 0x3f) | 0x80;
                  return (
                    byteToHex(bytes[0]) + byteToHex(bytes[1]) + byteToHex(bytes[2]) + byteToHex(bytes[3]) + '-' +
                    byteToHex(bytes[4]) + byteToHex(bytes[5]) + '-' +
                    byteToHex(bytes[6]) + byteToHex(bytes[7]) + '-' +
                    byteToHex(bytes[8]) + byteToHex(bytes[9]) + '-' +
                    byteToHex(bytes[10]) + byteToHex(bytes[11]) + byteToHex(bytes[12]) + byteToHex(bytes[13]) + byteToHex(bytes[14]) + byteToHex(bytes[15])
                  );
                }
                return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
                  const r = Math.random() * 16 | 0;
                  const v = c === 'x' ? r : (r & 0x3 | 0x8);
                  return v.toString(16);
                });
              };
            })();
          `}
        </Script>
        <Script
          src="https://cdn.platform.openai.com/deployments/chatkit/chatkit.js"
          strategy="beforeInteractive"
        />
        <div className="relative flex min-h-screen flex-col">
          <Providers>{children}</Providers>
        </div>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NeuroVault — Privacy-Preserving Neural Data Platform",
  description:
    "Store, control, and selectively share your brain data with privacy-preserving computation. Built with Zama FHE, Lit Protocol, Storacha, and Filecoin.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-gray-950 text-gray-100">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-gray-800 py-6">
          <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
            <p>NeuroVault — Built for PL Genesis: Frontiers of Collaboration Hackathon</p>
            <p className="mt-1">
              Powered by{" "}
              <span className="text-purple-400">Zama FHE</span> ·{" "}
              <span className="text-cyan-400">Lit Protocol</span> ·{" "}
              <span className="text-green-400">Storacha</span> ·{" "}
              <span className="text-blue-400">Filecoin</span>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}

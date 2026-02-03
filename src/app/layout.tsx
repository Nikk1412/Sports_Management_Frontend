import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar";
import { SessionProvider } from "./context/session-context";
import {Toaster} from "react-hot-toast"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Satej Sports Club",
  description: "Intra-college General Championship App",
  icons: {
    icon: "/sports-club-logo.jpg", // replaces default favicon
    shortcut: "/sports-club-logo.jpg", // ensures all browsers use it
    apple: "/sports-club-logo.jpg", // iOS support
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/sports-club-logo.jpg" />
      </head>
      <SessionProvider>
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        >
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <footer className="bg-white border-t border-gray-200 py-6">
            <div className="container mx-auto px-4 text-center text-gray-600 text-sm">
              <p>
                © {new Date().getFullYear()}{" "}
                <span className="font-semibold text-gray-800">
                  Satej Sports Club
                </span>
                , DYPCOE. All rights reserved.
              </p>
            </div>
          </footer>
          <Toaster />
        </body>
      </SessionProvider>
    </html>
  );
}

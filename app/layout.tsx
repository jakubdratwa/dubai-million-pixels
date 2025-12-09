import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { SimpleAuthProvider } from "@/components/SimpleAuthProvider";
import { Navbar } from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Dubai Million Pixels - Kup kawałek Dubaju",
  description: "Interaktywna mapa Dubaju podzielona na ~5,000 pól do zakupu",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl">
      <body className={inter.className}>
        <SimpleAuthProvider>
          <Navbar />
          <main>{children}</main>
          <Toaster position="top-right" />
        </SimpleAuthProvider>
      </body>
    </html>
  );
}


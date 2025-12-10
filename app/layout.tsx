"use client"

import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster, ToastBar, toast } from "react-hot-toast";
import { SimpleAuthProvider } from "@/components/SimpleAuthProvider";
import { Navbar } from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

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
          <Toaster position="bottom-right">
            {(t) => (
              <ToastBar toast={t}>
                {({ icon, message }) => (
                  <div className="flex items-center gap-2 w-full">
                    {icon}
                    <div className="flex-1">{message}</div>
                    <button
                      onClick={() => toast.dismiss(t.id)}
                      className="ml-2 p-1 hover:opacity-70 transition-opacity rounded"
                      aria-label="Zamknij"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M12 4L4 12M4 4L12 12"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>
                )}
              </ToastBar>
            )}
          </Toaster>
        </SimpleAuthProvider>
      </body>
    </html>
  );
}


import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Elucidate - AI Research Assistant",
  description: "Intelligent AI research assistant powered by multiple LLM providers",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-[#0a0a0a]">
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BoardProf Maroc",
  description: "AI whiteboard tutor for Moroccan 2BAC students (Darija + French scientific terms)",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}

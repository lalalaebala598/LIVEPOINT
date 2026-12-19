import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LIVEPOINT — город в прямом эфире",
  description: "Открытые городские камеры на интерактивной карте.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}

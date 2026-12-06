import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/store/app-store";
import { ToastBanner } from "@/components/ToastBanner";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Instituto Rua do Céu — Gestão de Frentes e Voluntariado",
  description:
    "Sistema de gestão operacional para o atendimento infantil, voluntariado, eventos, doações e finanças do Instituto Rua do Céu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className="min-h-screen antialiased bg-[#EEF3FA]">
        <AppProvider>
          <div className="min-h-screen flex justify-center">
            <div className="w-full max-w-[430px] min-h-screen bg-white sm:shadow-[0_0_40px_rgba(12,41,171,0.09)] relative flex flex-col">
              {children}
            </div>
          </div>
          <ToastBanner />
        </AppProvider>
      </body>
    </html>
  );
}

import "./globals.css";
import { ReactNode } from "react";
import { Inter } from "next/font/google";
import { Providers } from "../components/common/providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "AuraHealth | Ultimate Wellness App",
  description: "Track nutrition, exercise, abstinence, and skincare in one elegant dashboard."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="bg-surface">
      <body className={`${inter.className} bg-surface text-white min-h-screen`}> 
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}

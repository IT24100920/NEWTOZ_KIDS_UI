import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { KidsAudioProvider } from "@/shared/components/kids";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Newtoz Kids",
    template: "%s | Newtoz Kids",
  },
  description: "Watch, read, play, sing and colour with Tozy on Newtoz Kids.",
  // Staging only: remove before the public launch so the landing page can be indexed.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={`h-full antialiased ${plusJakartaSans.variable}`}>
      <body className="min-h-full bg-background font-sans text-foreground">
        {/* One audio provider for the whole site, so the mute choice and any
            spoken prompt carry across page changes. */}
        <KidsAudioProvider>{children}</KidsAudioProvider>
      </body>
    </html>
  );
}

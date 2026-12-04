import { Host_Grotesk, IBM_Plex_Mono, Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import Header from "@/components/header";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { Toaster } from "sonner";
import MoleculeCanvas from "@/components/molecule-canvas";

export const metadata = {
  title: { default: "SensAI — AI Career Coach", template: "%s · SensAI" },
  description:
    "Industry insights, AI resume builder, tailored cover letters and mock interviews — your AI career coach.",
  icons: { icon: "/logo.png", apple: "/logo.png", shortcut: "/logo.png" },
};

export const viewport = { themeColor: "#0e0e0e" };

// Host Grotesk has no Cyrillic: Ukrainian headings fall back to Inter via the font stack.
const display = Host_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const sans = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-sans", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin", "cyrillic"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

export default function RootLayout({ children }) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: dark,
        variables: { colorPrimary: "#deddd8", colorBackground: "#121212", borderRadius: "0px" },
      }}
    >
      <html lang="en" suppressHydrationWarning className={`${display.variable} ${sans.variable} ${mono.variable}`}>
        <body className="font-sans">
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
            <div className="grid-background">
              <MoleculeCanvas />
            </div>
            <Header />
            <main className="min-h-screen">{children}</main>
            <Toaster richColors theme="dark" position="top-center" />
            <footer className="container mt-24">
              <div className="flex flex-col justify-between gap-3 border-t border-border py-8 md:flex-row">
                <p className="label">SensAI — AI career coach</p>
                <p className="label">Made by 5ANi0 · {new Date().getFullYear()}</p>
              </div>
            </footer>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}

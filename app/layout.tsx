import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "ZECBridge", description: "Noir Wallet-powered ZEC integration and BNB destination intent." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

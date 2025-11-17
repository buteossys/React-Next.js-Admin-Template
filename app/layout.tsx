import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import "./globals.css";
import { BackendAuthProvider } from "../src/contexts/BackendAuthContext";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
});

// Minimal metadata for admin template
export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Admin dashboard template",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${roboto.variable} antialiased`}>
        <BackendAuthProvider>
          {children}
        </BackendAuthProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { GoogleOAuthProvider } from '@react-oauth/google';
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Recordari Application",
  description: "App to remind you the incoming exams",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const CLIENT_ID = '252561619278-t9sv6i82deml6k2h0mktdkvpf7l552s1.apps.googleusercontent.com';
  return (
    <html lang="en">
      <link
  rel="icon"
  href="/public/graduation-cap.svg"
  type="image/<generated>"
  sizes="<generated>"
/>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <GoogleOAuthProvider clientId={CLIENT_ID}>
        {children}
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}

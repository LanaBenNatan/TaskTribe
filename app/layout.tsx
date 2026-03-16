import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { AuthProvider } from "@/lib/auth";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "ChoreBoard",
  description: "Family chore management for kids",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased font-sans bg-gray-50 dark:bg-gray-950 min-h-screen">
        <StoreProvider>
          <AuthProvider>
            <Nav />
            {children}
          </AuthProvider>
        </StoreProvider>
      </body>
    </html>
  );
}

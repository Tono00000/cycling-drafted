import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { currentUser } from "@/lib/auth";
import { logout } from "./actions";

export const metadata: Metadata = {
  title: "Cycling Drafted",
  description: "Pick 20 riders. Score what they gain in UCI points on last season.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const user = await currentUser();
  return (
    <html lang="en">
      <body>
        <header className="top">
          <Link href="/" className="brand">Cycling Drafted</Link>
          <nav>
            <Link href="/">Ranking</Link>
            <Link href="/rules">Rules</Link>
            {user ? (
              <>
                <Link href="/team">My team</Link>
                <form action={logout}><button className="link">Log out</button></form>
              </>
            ) : (
              <>
                <Link href="/login">Log in</Link>
                <Link href="/signup" className="cta">Sign up</Link>
              </>
            )}
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}

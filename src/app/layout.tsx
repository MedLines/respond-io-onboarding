import { ViewTransition } from "react";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "respond.io onboarding",
  description: "A faster path from sign-up to the first customer reply.",
};

/**
 * Every route change runs as a view transition. The page cross-fades with an 8px shift (class "page" in tokens.css),
 * and elements with a shared name morph between screens.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-bg-canvas text-text-primary">
        <ViewTransition default="page">{children}</ViewTransition>
      </body>
    </html>
  );
}

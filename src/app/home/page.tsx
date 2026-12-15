/** Route /home: respond.io's onboarding page, with the test message that proves the first channel. */
import type { Metadata } from "next";
import { Home } from "@/screens/home/home";

export const metadata: Metadata = {
  title: "Onboarding | respond.io",
  description: "Connect your first channel, prove it with a test message, then reply.",
};

export default function HomePage() {
  return <Home />;
}

/** Route /: the first screen after sign-up. Two setup steps in respond.io's own layout, then Home. */
import type { Metadata } from "next";
import { Setup } from "@/screens/setup/setup";

export const metadata: Metadata = {
  title: "Setup | respond.io",
  description: "Tell us about your business, then connect your first channel.",
};

export default function StartPage() {
  return <Setup />;
}

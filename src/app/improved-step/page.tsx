/** Route /improved-step: sets the page metadata and renders the improved first-message step. */
import type { Metadata } from "next";
import { ImprovedStep } from "@/screens/improved-step/improved-step";

export const metadata: Metadata = {
  title: "Inbox | Nilewood",
  description: "The Inbox first run: the first message shows up where the user looks, and the guide ticks on real results.",
};

export default function ImprovedStepPage() {
  return <ImprovedStep />;
}

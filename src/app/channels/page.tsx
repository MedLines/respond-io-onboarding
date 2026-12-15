import type { Metadata } from "next";
import { PickChannelScreen } from "@/screens/second-screen/pick-channel-screen";

export const metadata: Metadata = { title: "Pick your first channel" };

export default function ChannelsPage() {
  return <PickChannelScreen />;
}

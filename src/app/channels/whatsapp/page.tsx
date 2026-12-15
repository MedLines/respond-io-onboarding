import type { Metadata } from "next";
import { ConnectWhatsAppScreen } from "@/screens/second-screen/connect-whatsapp-screen";

export const metadata: Metadata = { title: "Connect WhatsApp" };

export default function ConnectWhatsAppPage() {
  return <ConnectWhatsAppScreen />;
}

import type { Metadata } from "next";
import TicketView from "@/components/TicketView";

export const metadata: Metadata = { title: "Mon ticket", robots: { index: false } };

export default async function TicketPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <TicketView code={decodeURIComponent(code)} />;
}

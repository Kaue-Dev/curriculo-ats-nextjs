import { notFound } from "next/navigation";
import { DemoCheckout } from "@/components/custom/demo-checkout";

export default async function DemoCheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (process.env.PORTFOLIO_DEMO !== "true" || !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  return <DemoCheckout id={id} />;
}

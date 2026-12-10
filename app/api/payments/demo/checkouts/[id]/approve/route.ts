import { proxyBackend } from "@/lib/backend-proxy";

export const maxDuration = 150;

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (process.env.PORTFOLIO_DEMO !== "true" || !/^[0-9a-f-]{36}$/i.test(id)) {
    return Response.json({ error: "Pedido indisponível." }, { status: 404 });
  }
  return proxyBackend(request, `/payments/demo/checkouts/${id}/approve`);
}

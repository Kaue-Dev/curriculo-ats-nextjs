import { proxyBackend } from "@/lib/backend-proxy";

export const maxDuration = 150;

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return Response.json({ error: "Pedido indisponível." }, { status: 404 });
  return proxyBackend(request, `/payments/mercadopago/checkouts/${id}`);
}

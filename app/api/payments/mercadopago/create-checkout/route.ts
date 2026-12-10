import { proxyBackend } from "@/lib/backend-proxy";

export const maxDuration = 150;

export function POST(request: Request) {
  return proxyBackend(request, "/payments/mercadopago/create-checkout");
}

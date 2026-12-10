import { proxyBackend } from "@/lib/backend-proxy";

export const maxDuration = 150;

export function GET(request: Request) {
  return proxyBackend(request, "/credits");
}

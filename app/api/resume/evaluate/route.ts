import { proxyBackend } from "@/lib/backend-proxy";

export const maxDuration = 150;

export function POST(request: Request) {
  return proxyBackend(request, "/resume/evaluate", { timeout: 80_000, upload: true });
}

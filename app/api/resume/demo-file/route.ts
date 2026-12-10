import { proxyBackend } from "@/lib/backend-proxy";

export const maxDuration = 150;

export function GET(request: Request) {
  if (process.env.PORTFOLIO_DEMO !== "true") return new Response(null, { status: 404 });
  return proxyBackend(request, "/resume/demo-file");
}

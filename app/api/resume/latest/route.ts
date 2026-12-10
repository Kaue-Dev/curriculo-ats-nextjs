import { proxyBackend } from "@/lib/backend-proxy";

export const maxDuration = 150;

export function GET(request: Request) {
  const analysisId = new URL(request.url).searchParams.get("analysisId");
  const query = new URLSearchParams();
  if (analysisId) query.set("analysisId", analysisId);
  return proxyBackend(request, "/resume/latest?" + query);
}

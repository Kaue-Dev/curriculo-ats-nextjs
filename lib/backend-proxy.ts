import "server-only";

const CLIENT_UPLOAD_LIMIT = 5 * 1024 * 1024 + 64 * 1024;

export async function proxyBackend(
  request: Request,
  path: string,
  { timeout = 12_000, upload = false } = {},
) {
  if (request.method !== "GET" && !sameOrigin(request)) {
    return Response.json({ error: "Solicitação inválida." }, { status: 403 });
  }
  const contentType = request.headers.get("content-type");
  if (upload && !contentType?.toLowerCase().startsWith("multipart/form-data;")) {
    return Response.json({ error: "Envie um currículo pelo formulário." }, { status: 400 });
  }
  if (upload && Number(request.headers.get("content-length")) > CLIENT_UPLOAD_LIMIT) {
    return Response.json({ error: "Arquivo excede 5 MB." }, { status: 413 });
  }

  const backend = process.env.BACKEND_URL || "http://127.0.0.1:3001";
  const token = process.env.INTERNAL_API_TOKEN;
  const headers = new Headers();
  const cookie = request.headers.get("cookie");
  if (cookie) headers.set("cookie", cookie);
  if (contentType) headers.set("content-type", contentType);
  if (token) headers.set("x-internal-token", token);

  const deadline = AbortSignal.timeout(process.env.PORTFOLIO_DEMO === "true" ? Math.max(timeout, 120_000) : timeout);
  try {
    const target = new URL(path, backend);
    if (!["https:", "http:"].includes(target.protocol) || target.username || target.password) {
      throw new Error("Invalid backend URL");
    }
    const init: RequestInit & { duplex?: "half" } = {
      method: request.method,
      headers,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.any([deadline, request.signal]),
    };
    if (request.body) {
      init.body = request.body;
      init.duplex = "half";
    }
    const upstream = await fetch(target, init);
    const outgoing = new Headers({
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "content-type": upstream.headers.get("content-type") ?? "application/json",
    });
    for (const value of upstream.headers.getSetCookie()) outgoing.append("set-cookie", value);
    const attachment = upstream.headers.get("content-disposition");
    if (attachment) outgoing.set("content-disposition", attachment);
    const retry = upstream.headers.get("retry-after");
    if (retry) outgoing.set("retry-after", retry);
    return new Response(upstream.body, { status: upstream.status, headers: outgoing });
  } catch {
    if (deadline.aborted) return Response.json({ error: "O serviço demorou demais. Tente novamente." }, { status: 504 });
    return Response.json({ error: "Serviço indisponível no momento." }, { status: 502 });
  }
}

function sameOrigin(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const from = request.headers.get("origin");
  if (!from) return true;
  try {
    return new URL(from).origin === new URL(process.env.APP_ORIGIN || request.url).origin;
  } catch {
    return false;
  }
}

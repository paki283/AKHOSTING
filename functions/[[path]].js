const TARGET = "https://5000-7a16a7cb-3d13-485a-954a-8ffcf6cf578c.proxy.daytona.work";

export async function onRequest(context) {
  const request = context.request;
  const incomingUrl = new URL(request.url);
  const targetUrl = TARGET + incomingUrl.pathname + incomingUrl.search;

  const headers = new Headers(request.headers);
  headers.set("X-Daytona-Skip-Preview-Warning", "true");
  headers.set("X-Forwarded-Host", incomingUrl.host);
  headers.set("X-Forwarded-Proto", "https");
  headers.delete("host");

  const init = {
    method: request.method,
    headers,
    redirect: "manual",
  };

  if (!["GET", "HEAD"].includes(request.method)) {
    init.body = await request.arrayBuffer();
  }

  const upstream = await fetch(targetUrl, init);
  const respHeaders = new Headers(upstream.headers);
  respHeaders.delete("content-security-policy");

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: respHeaders,
  });
}

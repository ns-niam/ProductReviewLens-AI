import { NextRequest, NextResponse } from "next/server";

const ALLOWED_PATHS = new Set([
  "health",
  "api/v1/predict",
  "api/v1/predict/batch",
]);

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function proxyRequest(
  request: NextRequest,
  context: RouteContext,
): Promise<NextResponse> {
  const { path } = await context.params;
  const backendPath = path.join("/");

  if (!ALLOWED_PATHS.has(backendPath)) {
    return NextResponse.json(
      { detail: "Backend route not found" },
      { status: 404 },
    );
  }

  const expectedMethod = backendPath === "health" ? "GET" : "POST";
  if (request.method !== expectedMethod) {
    return NextResponse.json(
      { detail: "Method not allowed" },
      {
        status: 405,
        headers: { Allow: expectedMethod },
      },
    );
  }

  const backendBaseUrl = (
    process.env.BACKEND_INTERNAL_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    "http://127.0.0.1:8000"
  ).replace(/\/+$/, "");
  const upstreamUrl = new URL(
    `/${backendPath}${request.nextUrl.search}`,
    backendBaseUrl,
  );
  const headers = new Headers();
  headers.set("Accept", "application/json");

  const contentType = request.headers.get("content-type");
  if (contentType) {
    headers.set("Content-Type", contentType);
  }

  try {
    const upstream = await fetch(upstreamUrl, {
      method: request.method,
      headers,
      body: request.method === "GET" ? undefined : await request.arrayBuffer(),
      cache: "no-store",
    });

    const responseHeaders = new Headers();
    const upstreamContentType = upstream.headers.get("content-type");
    if (upstreamContentType) {
      responseHeaders.set("content-type", upstreamContentType);
    }

    return new NextResponse(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("Backend proxy request failed", error);
    return NextResponse.json(
      { detail: "Backend service is unreachable" },
      { status: 502 },
    );
  }
}

export async function GET(
  request: NextRequest,
  context: RouteContext,
): Promise<NextResponse> {
  return proxyRequest(request, context);
}

export async function POST(
  request: NextRequest,
  context: RouteContext,
): Promise<NextResponse> {
  return proxyRequest(request, context);
}

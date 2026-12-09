import { NextResponse, type NextRequest } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";

function getBearerToken(request: NextRequest): string | null {
  const authHeader = request.headers.get("authorization") ?? "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

function getConvexClient(): ConvexHttpClient | null {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL?.trim();
  if (!url) return null;
  return new ConvexHttpClient(url);
}

function statusFromError(message: string): number {
  if (message.includes("UNAUTHORIZED")) return 401;
  if (message.includes("FORBIDDEN")) return 403;
  if (message.includes("BAD_REQUEST")) return 400;
  return 500;
}

export async function GET(request: NextRequest) {
  const apiKey = getBearerToken(request);
  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing Authorization: Bearer <AI_ACCESS_KEY> header." },
      { status: 401 }
    );
  }

  const client = getConvexClient();
  if (!client) {
    return NextResponse.json(
      { error: "Convex backend is not configured." },
      { status: 503 }
    );
  }

  try {
    const result = await client.mutation(api.agentKeys.executeAgentRequest, {
      apiKey,
      action: "get_summary",
    });
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Request failed.";
    return NextResponse.json(
      { error: message },
      { status: statusFromError(message) }
    );
  }
}

export async function POST(request: NextRequest) {
  const apiKey = getBearerToken(request);
  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing Authorization: Bearer <AI_ACCESS_KEY> header." },
      { status: 401 }
    );
  }

  const client = getConvexClient();
  if (!client) {
    return NextResponse.json(
      { error: "Convex backend is not configured." },
      { status: 503 }
    );
  }

  let body: { action?: string; payload?: unknown };
  try {
    body = (await request.json()) as { action?: string; payload?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body.action || typeof body.action !== "string") {
    return NextResponse.json(
      { error: "Missing required `action` string in request body." },
      { status: 400 }
    );
  }

  try {
    const result = await client.mutation(api.agentKeys.executeAgentRequest, {
      apiKey,
      action: body.action,
      payloadJson: body.payload ? JSON.stringify(body.payload) : undefined,
    });
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Request failed.";
    return NextResponse.json(
      { error: message },
      { status: statusFromError(message) }
    );
  }
}

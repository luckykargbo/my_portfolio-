import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { ConvexHttpClient } from "convex/browser";
import { z } from "zod";
import { api } from "../../../../convex/_generated/api";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type, Accept, Mcp-Session-Id",
};

function withCors(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    headers.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function getBearerToken(request: Request): string | null {
  const authHeader = request.headers.get("authorization") ?? "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (match) return match[1].trim();
  const url = new URL(request.url);
  const queryKey = url.searchParams.get("api_key");
  return queryKey ? queryKey.trim() : null;
}

function buildPortfolioMcpServer(convex: ConvexHttpClient, apiKey: string): McpServer {
  const server = new McpServer({
    name: "lucky-personal-portfolio-mcp",
    version: "1.0.0",
  });

  const runAction = async (action: string, payload?: unknown) => {
    const result = await convex.mutation(api.agentKeys.executeAgentRequest, {
      apiKey,
      action,
      payloadJson: payload ? JSON.stringify(payload) : undefined,
    });
    return {
      content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
    };
  };

  server.tool(
    "get_portfolio_summary",
    "Read the live portfolio profile, homepage copy, published projects, active theme, and YouTube videos. Requires read:portfolio scope.",
    {},
    async () => runAction("get_summary")
  );

  server.tool(
    "toggle_thunder",
    "Enable or disable the Thunder lightning & Skull/Robot/Hacker hologram photo effects across the website. Requires write:themes scope.",
    {
      enabled: z.boolean().describe("Set true to enable thunder/hologram effects, false to remove them."),
      globalSparks: z.boolean().optional().describe("Enable site-wide click lightning and spark trail."),
      figureMode: z
        .enum(["auto", "skull", "robot", "hacker"])
        .optional()
        .describe("Hologram figure shown on photo hover/tap."),
    },
    async (args) => runAction("toggle_thunder", args)
  );

  server.tool(
    "set_theme",
    "Change the live website theme, colors, border frame, and GUI layout (editorial or agentic-dark). Requires write:themes scope.",
    {
      id: z.string().describe("Theme identifier (e.g. agentic-viral-dark, christmas-classic, editorial-blue)"),
      name: z.string().describe("Display name of the theme"),
      category: z.string().describe("Category: editorial, christmas, easter, eid, or cultural"),
      frameStyle: z.enum([
        "none",
        "editorial-border",
        "festive-ribbon",
        "crescent-gold",
        "spring-pastel",
        "double-frame",
      ]),
      layoutMode: z.enum(["editorial", "agentic-dark"]).optional(),
      occasionBanner: z.string().optional(),
      colors: z.object({
        canvas: z.string(),
        surface: z.string(),
        ink: z.string(),
        muted: z.string(),
        accent: z.string(),
        accentSoft: z.string(),
        border: z.string(),
      }),
    },
    async (args) => runAction("set_theme", args)
  );

  server.tool(
    "update_homepage_copy",
    "Update the homepage eyebrow, headline, or intro paragraph. Requires write:content scope.",
    {
      eyebrow: z.string().optional(),
      headline: z.string().optional(),
      intro: z.string().optional(),
    },
    async (args) => runAction("update_homepage_copy", args)
  );

  server.tool(
    "create_project",
    "Create a new portfolio project in Convex. Requires write:projects scope.",
    {
      title: z.string(),
      slug: z.string().describe("Lowercase alphanumeric hyphenated slug (e.g. my-new-app)"),
      summary: z.string(),
      description: z.string().optional(),
      category: z.string().optional(),
      projectType: z.enum(["flagship", "independent", "collaboration", "experiment"]).optional(),
      technologies: z.array(z.string()).optional(),
      featured: z.boolean().optional(),
      status: z.enum(["draft", "published", "archived"]).optional(),
    },
    async (args) => runAction("create_project", args)
  );

  server.tool(
    "create_album",
    "Create a new photography album in Convex. Requires write:albums scope.",
    {
      title: z.string(),
      slug: z.string().describe("Lowercase alphanumeric hyphenated slug (e.g. student-life)"),
      description: z.string(),
      categoryLabel: z.string().optional(),
      status: z.enum(["draft", "published", "archived"]).optional(),
    },
    async (args) => runAction("create_album", args)
  );

  server.tool(
    "upsert_youtube_videos",
    "Set the Watch from YouTube video list displayed on the portfolio. Requires write:youtube scope.",
    {
      videos: z.array(
        z.object({
          id: z.string(),
          title: z.string(),
          url: z.string(),
          description: z.string().optional(),
          isShort: z.boolean().optional(),
          visible: z.boolean(),
        })
      ),
    },
    async (args) => runAction("upsert_youtube_videos", args)
  );

  return server;
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return withCors(
    Response.json(
      {
        name: "lucky-personal-portfolio-mcp",
        protocol: "Model Context Protocol (Streamable HTTP)",
        usage:
          "Send MCP JSON-RPC POST requests with Header 'Authorization: Bearer pf_ai_...' and 'Accept: application/json, text/event-stream'.",
        openapi: "https://lucky-personal-portfolio.netlify.app/api/agent/openapi.json",
      },
      { status: 405 }
    )
  );
}

export async function POST(request: Request) {
  const apiKey = getBearerToken(request);
  if (!apiKey || !apiKey.startsWith("pf_ai_")) {
    return withCors(
      Response.json(
        { error: "Unauthorized. Provide Authorization: Bearer pf_ai_..." },
        { status: 401 }
      )
    );
  }

  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL?.trim();
  if (!convexUrl) {
    return withCors(
      Response.json({ error: "Convex backend is not configured." }, { status: 503 })
    );
  }

  const convex = new ConvexHttpClient(convexUrl);
  const server = buildPortfolioMcpServer(convex, apiKey);
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  await server.connect(transport);
  const response = await transport.handleRequest(request);
  return withCors(response);
}

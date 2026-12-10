import { NextResponse } from "next/server";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "") ||
    "https://lucky-personal-portfolio.netlify.app";

  const spec = {
    openapi: "3.1.0",
    info: {
      title: "Personal Portfolio & Owner CMS Agent API",
      version: "1.0.0",
      description:
        "Universal scoped API allowing authorized AI assistants (ChatGPT, Claude, Gemini, Antigravity, Cursor, and custom agents) to inspect and manage the live Personal Portfolio using an owner-issued Bearer key (pf_ai_...).",
    },
    servers: [{ url: baseUrl }],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          description:
            "Owner-issued scoped AI Access Key starting with pf_ai_ from /admin/studio -> Site Settings.",
        },
      },
    },
    security: [{ BearerAuth: [] }],
    paths: {
      "/api/agent/v1": {
        get: {
          operationId: "getPortfolioSummary",
          summary: "Read live portfolio summary, active theme, projects, and settings",
          responses: {
            "200": { description: "Live portfolio summary JSON" },
            "401": { description: "Invalid or revoked API key" },
          },
        },
        post: {
          operationId: "executePortfolioAction",
          summary: "Execute a scoped portfolio action",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["action"],
                  properties: {
                    action: {
                      type: "string",
                      enum: [
                        "get_summary",
                        "set_theme",
                        "toggle_thunder",
                        "update_homepage_copy",
                        "upsert_youtube_videos",
                        "create_project",
                        "create_album",
                      ],
                    },
                    payload: {
                      type: "object",
                      additionalProperties: true,
                    },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "Action completed successfully" },
            "400": { description: "Invalid payload" },
            "401": { description: "Invalid or revoked API key" },
            "403": { description: "Key lacks required scope" },
          },
        },
      },
    },
  };

  return NextResponse.json(spec, { headers: CORS_HEADERS });
}

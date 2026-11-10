import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Health check của frontend Next.js.
 * Dùng cho Docker healthcheck, Nginx upstream check và monitoring.
 */
export async function GET() {
  return NextResponse.json({
    status: "UP",
    service: "find-work-frontend",
    timestamp: new Date().toISOString(),
  });
}

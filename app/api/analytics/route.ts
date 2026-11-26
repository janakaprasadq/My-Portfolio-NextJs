import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

const MAX_PATH_LENGTH = 200;
const MAX_DURATION_MS = 30 * 60 * 1000; // 30 minutes cap
const ALLOWED_EVENT_TYPES = new Set(["pageview", "event", "engagement"]);
const BOT_UA_REGEX = /bot|crawler|spider|slurp|headless|pingdom|uptime|lighthouse|pagespeed|curl|wget|python-requests/i;

function parseUserAgent(ua: string): { device: string; browser: string } {
  const isTablet = /ipad|tablet|playbook|silk/i.test(ua);
  const isMobile = !isTablet && /mobi|android|iphone|ipod|blackberry|iemobile|opera mini/i.test(ua);
  const device = isTablet ? "Tablet" : isMobile ? "Mobile" : "Desktop";

  let browser = "Other";
  if (/edg\//i.test(ua)) browser = "Edge";
  else if (/opr\//i.test(ua) || /opera/i.test(ua)) browser = "Opera";
  else if (/chrome|crios/i.test(ua)) browser = "Chrome";
  else if (/firefox|fxios/i.test(ua)) browser = "Firefox";
  else if (/safari/i.test(ua)) browser = "Safari";

  return { device, browser };
}

function normalizeReferrer(raw: unknown): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    if (!host || host === "localhost" || host === "127.0.0.1") return null;
    return host.slice(0, 120);
  } catch {
    return trimmed.slice(0, 120);
  }
}

export async function POST(request: Request) {
  try {
    const ua = request.headers.get("user-agent") || "";
    if (BOT_UA_REGEX.test(ua)) {
      return NextResponse.json({ success: true, ignored: "bot" });
    }

    const body = await request.json();
    const rawPath = body?.path;

    if (!rawPath || typeof rawPath !== "string") {
      return NextResponse.json({ error: "Invalid path provided." }, { status: 400 });
    }

    const path = rawPath.trim().slice(0, MAX_PATH_LENGTH);

    // Only allow valid relative application paths
    if (!path.startsWith("/") || path.startsWith("//")) {
      return NextResponse.json({ error: "Malformed path." }, { status: 400 });
    }

    // Skip tracking for admin and api routes to avoid inflating or polluting analytics
    if (path.startsWith("/admin") || path.startsWith("/api")) {
      return NextResponse.json({ success: true, ignored: true });
    }

    const rawType = typeof body?.eventType === "string" ? body.eventType : "pageview";
    const eventType = ALLOWED_EVENT_TYPES.has(rawType) ? rawType : "pageview";

    const sessionId =
      typeof body?.sessionId === "string" && body.sessionId.trim()
        ? body.sessionId.trim().slice(0, 64)
        : null;

    const referrer = normalizeReferrer(body?.referrer);
    const utmSource =
      typeof body?.utmSource === "string" && body.utmSource.trim()
        ? body.utmSource.trim().toLowerCase().slice(0, 60)
        : null;

    const rawDuration = typeof body?.durationMs === "number" ? Math.round(body.durationMs) : null;
    const durationMs =
      rawDuration !== null && rawDuration > 500 && rawDuration <= MAX_DURATION_MS
        ? rawDuration
        : null;

    const { device, browser } = parseUserAgent(ua);
    const country = (request.headers.get("x-vercel-ip-country") || "Unknown").slice(0, 60);
    const city = (request.headers.get("x-vercel-ip-city") || "Unknown").slice(0, 80);

    await prisma.pageView.create({
      data: {
        path,
        eventType,
        sessionId,
        referrer,
        utmSource,
        device,
        browser,
        durationMs,
        country,
        city,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.warn("Analytics Error:", (error as Error)?.message || error);
    return NextResponse.json({ success: false, error: "Failed to record view." }, { status: 200 });
  }
}

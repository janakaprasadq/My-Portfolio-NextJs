"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function getSessionId(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const key = "jp_analytics_sid";
    let sid = window.sessionStorage.getItem(key);
    if (!sid) {
      sid =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(key, sid);
    }
    return sid;
  } catch {
    return undefined;
  }
}

function sendTelemetry(payload: Record<string, unknown>) {
  try {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Silent fail
  }
}

export function trackCustomEvent(eventPath: string) {
  sendTelemetry({
    path: eventPath,
    eventType: "event",
    sessionId: getSessionId(),
  });
}

export default function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;

    const sessionId = getSessionId();
    const startTime = Date.now();
    let engagementSent = false;

    let utmSource: string | undefined;
    try {
      const params = new URLSearchParams(window.location.search);
      utmSource = params.get("utm_source") || undefined;
    } catch {
      // Ignore
    }

    const referrer =
      typeof document !== "undefined" && document.referrer
        ? document.referrer
        : undefined;

    sendTelemetry({
      path: pathname,
      eventType: "pageview",
      sessionId,
      referrer,
      utmSource,
    });

    const flushEngagement = () => {
      if (engagementSent) return;
      const durationMs = Date.now() - startTime;
      if (durationMs < 1000) return;
      engagementSent = true;
      sendTelemetry({
        path: pathname,
        eventType: "engagement",
        sessionId,
        durationMs,
      });
    };

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        flushEngagement();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      flushEngagement();
    };
  }, [pathname]);

  return null;
}

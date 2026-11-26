import { prisma } from "@/lib/prisma";
import {
  FolderKanban,
  Briefcase,
  GraduationCap,
  Code2,
  Award,
  Eye,
  MapPin,
  Globe,
  Mail,
  Download,
  TrendingUp,
  Layers,
  ArrowUpRight,
  Users,
  Clock,
  Monitor,
  Share2,
  MousePointerClick,
} from "lucide-react";
import { PageView } from "@prisma/client";
import Link from "next/link";

export const dynamic = "force-dynamic";

function formatDuration(ms: number): string {
  if (!ms || ms <= 0) return "0s";
  const totalSec = Math.round(ms / 1000);
  if (totalSec < 60) return `${totalSec}s`;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}m ${secs}s`;
}

function formatDelta(current: number, previous: number): string {
  if (previous === 0) return current > 0 ? `+${current} this week` : "No prior data";
  const pct = Math.round(((current - previous) / previous) * 100);
  return `${pct >= 0 ? "+" : ""}${pct}% vs prev 7d`;
}

type RangeKey = "7d" | "30d" | "90d";

const RANGE_CONFIG: Record<RangeKey, { days: number; label: string; prevLabel: string }> = {
  "7d": { days: 7, label: "7 DAYS", prevLabel: "prev 7d" },
  "30d": { days: 30, label: "30 DAYS", prevLabel: "prev 30d" },
  "90d": { days: 90, label: "90 DAYS", prevLabel: "prev 90d" },
};

export default async function AdminDashboard({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const resolvedParams = await searchParams;
  const range: RangeKey =
    resolvedParams?.range === "7d" || resolvedParams?.range === "90d"
      ? resolvedParams.range
      : "30d";
  const rangeCfg = RANGE_CONFIG[range];
  let stats = {
    projects: 0,
    experience: 0,
    education: 0,
    skills: 0,
    certificates: 0,
    pageViews: 0,
    uniqueSessions: 0,
    avgDurationMs: 0,
    viewsDeltaText: "All-time traffic",
    unreadMessages: 0,
    totalMessages: 0,
    resumeDownloads: 0,
    outboundClicks: 0,
  };

  let recentVisitors: PageView[] = [];
  let topPages: { path: string; count: number }[] = [];
  let topCountries: { country: string; count: number }[] = [];
  let topDevices: { device: string; count: number; pct: number }[] = [];
  let topReferrers: { source: string; count: number }[] = [];
  let topProjects: { id: string; title: string; views: number; clicks: number }[] = [];
  let activityDays: { label: string; count: number; showLabel?: boolean }[] = [];

  try {
    const windowStart = new Date();
    windowStart.setDate(windowStart.getDate() - (rangeCfg.days - 1));
    windowStart.setHours(0, 0, 0, 0);

    const prevWindowStart = new Date(windowStart);
    prevWindowStart.setDate(prevWindowStart.getDate() - rangeCfg.days);

    const [
      projectsList,
      expCount,
      eduCount,
      skillsCount,
      certCount,
      pageViewsCount,
      prevWindowCount,
      unreadCount,
      messagesTotal,
      resumeDownloadsCount,
      outboundClicksCount,
      distinctSessions,
      avgEngagement,
      visitorsList,
      rawTopPages,
      rawTopCountries,
      rawTopDevices,
      rawReferrers,
      rawProjectViews,
      rawProjectClicks,
      viewsInWindow,
    ] = await Promise.all([
      prisma.project.findMany({ select: { id: true, title: true } }),
      prisma.experience.count(),
      prisma.education.count(),
      prisma.skillCategory.count(),
      prisma.certificate.count(),
      prisma.pageView.count({ where: { eventType: "pageview" } }),
      prisma.pageView.count({
        where: {
          eventType: "pageview",
          createdAt: { gte: prevWindowStart, lt: windowStart },
        },
      }),
      prisma.contactMessage.count({ where: { isRead: false } }),
      prisma.contactMessage.count(),
      prisma.pageView.count({ where: { path: "/cv/download" } }),
      prisma.pageView.count({
        where: {
          eventType: "event",
          OR: [
            { path: { startsWith: "/project-demo/" } },
            { path: { startsWith: "/project-github/" } },
            { path: "/whatsapp/click" },
          ],
        },
      }),
      prisma.pageView.groupBy({
        by: ["sessionId"],
        where: { sessionId: { not: null }, eventType: "pageview", createdAt: { gte: windowStart } },
      }),
      prisma.pageView.aggregate({
        where: { eventType: "engagement", durationMs: { not: null }, createdAt: { gte: windowStart } },
        _avg: { durationMs: true },
      }),
      prisma.pageView.findMany({
        where: { eventType: "pageview" },
        take: 6,
        orderBy: { createdAt: "desc" },
      }),
      prisma.pageView.groupBy({
        by: ["path"],
        where: { eventType: "pageview", createdAt: { gte: windowStart } },
        _count: { path: true },
        orderBy: { _count: { path: "desc" } },
        take: 5,
      }),
      prisma.pageView.groupBy({
        by: ["country"],
        where: { country: { not: null }, eventType: "pageview", createdAt: { gte: windowStart } },
        _count: { country: true },
        orderBy: { _count: { country: "desc" } },
        take: 5,
      }),
      prisma.pageView.groupBy({
        by: ["device"],
        where: { device: { not: null }, eventType: "pageview", createdAt: { gte: windowStart } },
        _count: { device: true },
        orderBy: { _count: { device: "desc" } },
      }),
      prisma.pageView.findMany({
        where: { eventType: "pageview", createdAt: { gte: windowStart } },
        select: { referrer: true, utmSource: true },
        take: 1000,
        orderBy: { createdAt: "desc" },
      }),
      prisma.pageView.groupBy({
        by: ["path"],
        where: { eventType: "pageview", path: { startsWith: "/projects/" }, createdAt: { gte: windowStart } },
        _count: { path: true },
        orderBy: { _count: { path: "desc" } },
        take: 5,
      }),
      prisma.pageView.groupBy({
        by: ["path"],
        where: {
          eventType: "event",
          createdAt: { gte: windowStart },
          OR: [
            { path: { startsWith: "/project-demo/" } },
            { path: { startsWith: "/project-github/" } },
          ],
        },
        _count: { path: true },
      }),
      prisma.pageView.findMany({
        where: { eventType: "pageview", createdAt: { gte: windowStart } },
        select: { createdAt: true },
      }),
    ]);

    const deltaPct =
      prevWindowCount === 0
        ? viewsInWindow.length > 0
          ? `+${viewsInWindow.length} in ${rangeCfg.label.toLowerCase()}`
          : "No prior data"
        : `${Math.round(((viewsInWindow.length - prevWindowCount) / prevWindowCount) * 100) >= 0 ? "+" : ""}${Math.round(((viewsInWindow.length - prevWindowCount) / prevWindowCount) * 100)}% vs ${rangeCfg.prevLabel}`;

    stats = {
      projects: projectsList.length,
      experience: expCount,
      education: eduCount,
      skills: skillsCount,
      certificates: certCount,
      pageViews: pageViewsCount,
      uniqueSessions: distinctSessions.length,
      avgDurationMs: Math.round(avgEngagement._avg.durationMs || 0),
      viewsDeltaText: deltaPct,
      unreadMessages: unreadCount,
      totalMessages: messagesTotal,
      resumeDownloads: resumeDownloadsCount,
      outboundClicks: outboundClicksCount,
    };

    recentVisitors = visitorsList;
    topPages = rawTopPages.map((p) => ({ path: p.path, count: p._count.path }));
    topCountries = rawTopCountries.map((c) => ({
      country: c.country || "Unknown",
      count: c._count.country,
    }));

    const totalDeviceViews = rawTopDevices.reduce((sum, d) => sum + d._count.device, 0) || 1;
    topDevices = rawTopDevices.map((d) => ({
      device: d.device || "Desktop",
      count: d._count.device,
      pct: Math.round((d._count.device / totalDeviceViews) * 100),
    }));

    const sourceCounts = new Map<string, number>();
    rawReferrers.forEach((r) => {
      const src = r.utmSource || r.referrer || "Direct / Bookmark";
      sourceCounts.set(src, (sourceCounts.get(src) || 0) + 1);
    });
    topReferrers = Array.from(sourceCounts.entries())
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const projectTitleMap = new Map(projectsList.map((p) => [p.id, p.title]));
    const clicksByProject = new Map<string, number>();
    rawProjectClicks.forEach((c) => {
      const pid = c.path.replace(/^\/project-(demo|github)\//, "");
      clicksByProject.set(pid, (clicksByProject.get(pid) || 0) + c._count.path);
    });
    topProjects = rawProjectViews.map((pv) => {
      const pid = pv.path.replace(/^\/projects\//, "");
      return {
        id: pid,
        title: projectTitleMap.get(pid) || pid,
        views: pv._count.path,
        clicks: clicksByProject.get(pid) || 0,
      };
    });

    // Group activity across selected window
    if (range === "90d") {
      // 13 weekly buckets
      const buckets: { start: Date; end: Date; label: string; count: number }[] = [];
      for (let w = 12; w >= 0; w--) {
        const start = new Date();
        start.setDate(start.getDate() - (w * 7 + 6));
        start.setHours(0, 0, 0, 0);
        const end = new Date(start);
        end.setDate(end.getDate() + 7);
        buckets.push({
          start,
          end,
          label: start.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
          count: 0,
        });
      }
      viewsInWindow.forEach((v) => {
        const dt = new Date(v.createdAt);
        const bucket = buckets.find((b) => dt >= b.start && dt < b.end);
        if (bucket) bucket.count += 1;
      });
      activityDays = buckets.map((b, i) => ({
        label: b.label,
        count: b.count,
        showLabel: i % 2 === 0 || i === buckets.length - 1,
      }));
    } else {
      const daysMap = new Map<string, { label: string; count: number }>();
      for (let i = rangeCfg.days - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const isoKey = d.toISOString().slice(0, 10);
        const dayLabel =
          range === "7d"
            ? d.toLocaleDateString(undefined, { weekday: "short" })
            : d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
        daysMap.set(isoKey, { label: dayLabel, count: 0 });
      }
      viewsInWindow.forEach((v) => {
        const isoKey = new Date(v.createdAt).toISOString().slice(0, 10);
        const entry = daysMap.get(isoKey);
        if (entry) entry.count += 1;
      });
      const entries = Array.from(daysMap.values());
      activityDays = entries.map((e, i) => ({
        label: e.label,
        count: e.count,
        showLabel: range === "7d" || i % 5 === 0 || i === entries.length - 1,
      }));
    }
  } catch (error) {
    console.warn("Database connection error in AdminDashboard:", (error as Error)?.message || error);
  }

  const maxDayCount = Math.max(...activityDays.map((d) => d.count), 1);

  const statCards = [
    {
      name: "New Inquiries",
      value: stats.unreadMessages,
      subtext: `${stats.totalMessages} total messages`,
      icon: Mail,
      href: "/admin/messages",
    },
    {
      name: "Page Views",
      value: stats.pageViews,
      subtext: stats.viewsDeltaText,
      icon: Eye,
    },
    {
      name: "Unique Sessions",
      value: stats.uniqueSessions,
      subtext: `${stats.outboundClicks} demo/repo clicks`,
      icon: Users,
    },
    {
      name: "Avg. Time / Page",
      value: formatDuration(stats.avgDurationMs),
      subtext: `${stats.resumeDownloads} CV downloads`,
      icon: Clock,
    },
    {
      name: "CV Downloads",
      value: stats.resumeDownloads,
      subtext: "Recruiters & leads",
      icon: Download,
    },
    {
      name: "Projects",
      value: stats.projects,
      subtext: "Active portfolio",
      icon: FolderKanban,
      href: "/admin/projects",
    },
    {
      name: "Experience",
      value: stats.experience,
      subtext: "Timeline nodes",
      icon: Briefcase,
      href: "/admin/experience",
    },
    {
      name: "Education",
      value: stats.education,
      subtext: "Degrees & institutions",
      icon: GraduationCap,
      href: "/admin/education",
    },
    {
      name: "Skill Categories",
      value: stats.skills,
      subtext: "Tech stacks",
      icon: Code2,
      href: "/admin/skills",
    },
    {
      name: "Certifications",
      value: stats.certificates,
      subtext: "Verified credentials",
      icon: Award,
      href: "/admin/certificates",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Dashboard Overview</h1>
          <p className="text-gray-400 text-sm">
            Live visitor analytics, engagement telemetry, and portfolio management.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Link
            href="/admin/messages"
            className="inline-flex items-center px-3.5 py-1.5 bg-[#141a18] hover:bg-[#1a221f] text-[#e87a24] border border-[#1e2624] text-xs font-mono font-semibold transition-colors"
          >
            <Mail size={14} className="mr-2" />
            INQUIRIES ({stats.unreadMessages})
          </Link>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center px-3.5 py-1.5 bg-[#101415] hover:bg-[#141a18] text-[#e5ece8] border border-[#1e2624] text-xs font-mono transition-colors"
          >
            <span>LIVE TELEMETRY</span>
            <ArrowUpRight size={14} className="ml-1.5" />
          </Link>
        </div>
      </div>

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((stat) => {
          const Content = (
            <div className="bg-[#0c0f10] border border-[#1e2624] p-5 hover:border-[#2d3834] transition-colors group relative flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2 bg-[#141a18] border border-[#1e2624] text-[#e87a24]">
                  <stat.icon size={18} />
                </div>
                {stat.href && (
                  <span className="text-[11px] font-mono text-[#53625b] group-hover:text-[#e87a24] transition-colors flex items-center uppercase">
                    SPEC <ArrowUpRight size={12} className="ml-0.5" />
                  </span>
                )}
              </div>
              <div>
                <div className="text-2xl font-bold font-mono text-[#e5ece8] mb-1 group-hover:text-white transition-colors">
                  {stat.value}
                </div>
                <div className="text-xs font-semibold text-[#81918a] font-mono uppercase">{stat.name}</div>
                <div className="text-[11px] text-[#53625b] mt-0.5 font-mono">{stat.subtext}</div>
              </div>
            </div>
          );

          return stat.href ? (
            <Link key={stat.name} href={stat.href} className="block">
              {Content}
            </Link>
          ) : (
            <div key={stat.name}>{Content}</div>
          );
        })}
      </div>

      {/* Analytics Visual Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Windowed Pageviews Trend */}
        <div className="lg:col-span-8 bg-[#0c0f10] border border-[#1e2624] p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-3 border-b border-[#1e2624]">
            <div className="flex items-center space-x-3">
              <div className="p-1.5 bg-[#141a18] border border-[#1e2624] text-[#e87a24]">
                <TrendingUp size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#e5ece8] font-mono">
                  {rangeCfg.label} Visitor Telemetry
                </h3>
                <p className="text-[11px] font-mono text-[#53625b]">
                  {range === "90d" ? "Weekly" : "Daily"} page views (bot-filtered)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 font-mono text-[11px]">
              {(["7d", "30d", "90d"] as RangeKey[]).map((key) => (
                <Link
                  key={key}
                  href={`/admin?range=${key}`}
                  className={`px-2.5 py-1 border transition-colors uppercase ${
                    range === key
                      ? "bg-[#e87a24] text-[#0a0d0e] border-[#e87a24] font-semibold"
                      : "bg-[#101415] text-[#81918a] border-[#1e2624] hover:border-[#2d3834] hover:text-[#e5ece8]"
                  }`}
                >
                  {key}
                </Link>
              ))}
            </div>
          </div>

          <div className="h-44 flex items-end justify-between gap-1.5 pt-6 border-b border-[#1e2624] pb-3">
            {activityDays.map((day, idx) => {
              const heightPercent = Math.max((day.count / maxDayCount) * 100, 8);
              return (
                <div
                  key={`${day.label}-${idx}`}
                  title={`${day.label}: ${day.count} views`}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end group min-w-0"
                >
                  <span className="text-[10px] font-mono text-[#81918a] opacity-0 group-hover:opacity-100 transition-opacity">
                    {day.count}
                  </span>
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className="w-full max-w-[36px] bg-[#e87a24] hover:bg-[#f38a38] transition-colors"
                  />
                  <span className="text-[10px] font-mono text-[#53625b] truncate max-w-full">
                    {day.showLabel === false ? "" : day.label}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between pt-3 text-[11px] font-mono text-[#53625b]">
            <span>TELEMETRY WINDOW: {rangeCfg.label}</span>
            <span className="text-[#e87a24]">WINDOW VIEWS: {activityDays.reduce((a, b) => a + b.count, 0)}</span>
          </div>
        </div>

        {/* Top Countries */}
        <div className="lg:col-span-4 bg-[#0c0f10] border border-[#1e2624] p-6">
          <div className="flex items-center space-x-3 mb-5 pb-3 border-b border-[#1e2624]">
            <div className="p-1.5 bg-[#141a18] border border-[#1e2624] text-[#e87a24]">
              <Globe size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#e5ece8] font-mono">
                Origin Nodes
              </h3>
              <p className="text-[11px] font-mono text-[#53625b]">Traffic by geo-location</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {topCountries.length > 0 ? (
              topCountries.map((c) => (
                <div key={c.country} className="flex items-center justify-between text-xs font-mono p-2 bg-[#101415] border border-[#1e2624]">
                  <div className="flex items-center space-x-2 text-[#81918a]">
                    <MapPin size={12} className="text-[#e87a24]" />
                    <span>{c.country}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-[#e5ece8]">
                    {c.count} HITS
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs font-mono text-[#53625b] py-6 text-center">
                NO GEOLOCATION RECORDS DETECTED.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Rich Telemetry Row: Top Projects, Traffic Sources & Device Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Viewed Projects */}
        <div className="bg-[#0c0f10] border border-[#1e2624] p-6">
          <div className="flex items-center space-x-3 mb-5 pb-3 border-b border-[#1e2624]">
            <div className="p-1.5 bg-[#141a18] border border-[#1e2624] text-[#e87a24]">
              <MousePointerClick size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#e5ece8] font-mono">
                Top Projects
              </h3>
              <p className="text-[11px] font-mono text-[#53625b]">Views &amp; demo/repo clicks</p>
            </div>
          </div>

          <div className="space-y-2">
            {topProjects.length > 0 ? (
              topProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="flex items-center justify-between p-2.5 bg-[#101415] border border-[#1e2624] text-xs font-mono gap-2"
                >
                  <span className="text-[#e5ece8] truncate">{proj.title}</span>
                  <span className="text-[11px] text-[#e87a24] shrink-0">
                    {proj.views}V / {proj.clicks}C
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs font-mono text-[#53625b] py-4 text-center">NO PROJECT VIEWS YET.</p>
            )}
          </div>
        </div>

        {/* Traffic Sources */}
        <div className="bg-[#0c0f10] border border-[#1e2624] p-6">
          <div className="flex items-center space-x-3 mb-5 pb-3 border-b border-[#1e2624]">
            <div className="p-1.5 bg-[#141a18] border border-[#1e2624] text-[#e87a24]">
              <Share2 size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#e5ece8] font-mono">
                Traffic Sources
              </h3>
              <p className="text-[11px] font-mono text-[#53625b]">Referrers &amp; UTM channels</p>
            </div>
          </div>

          <div className="space-y-2">
            {topReferrers.length > 0 ? (
              topReferrers.map((ref) => (
                <div
                  key={ref.source}
                  className="flex items-center justify-between p-2.5 bg-[#101415] border border-[#1e2624] text-xs font-mono"
                >
                  <span className="text-[#81918a] truncate max-w-[180px]">{ref.source}</span>
                  <span className="font-semibold text-[#e5ece8]">{ref.count} HITS</span>
                </div>
              ))
            ) : (
              <p className="text-xs font-mono text-[#53625b] py-4 text-center">NO REFERRER DATA YET.</p>
            )}
          </div>
        </div>

        {/* Device Breakdown */}
        <div className="bg-[#0c0f10] border border-[#1e2624] p-6">
          <div className="flex items-center space-x-3 mb-5 pb-3 border-b border-[#1e2624]">
            <div className="p-1.5 bg-[#141a18] border border-[#1e2624] text-[#e87a24]">
              <Monitor size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#e5ece8] font-mono">
                Client Devices
              </h3>
              <p className="text-[11px] font-mono text-[#53625b]">Viewport distribution</p>
            </div>
          </div>

          <div className="space-y-3">
            {topDevices.length > 0 ? (
              topDevices.map((d) => (
                <div key={d.device} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#81918a]">{d.device}</span>
                    <span className="text-[#e5ece8]">{d.pct}% ({d.count})</span>
                  </div>
                  <div className="h-1.5 bg-[#141a18] border border-[#1e2624] overflow-hidden">
                    <div className="h-full bg-[#e87a24]" style={{ width: `${d.pct}%` }} />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs font-mono text-[#53625b] py-4 text-center">NO DEVICE TELEMETRY YET.</p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Top Pages & Recent Visitors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Pages */}
        <div className="bg-[#0c0f10] border border-[#1e2624] p-6">
          <div className="flex items-center space-x-3 mb-5 pb-3 border-b border-[#1e2624]">
            <div className="p-1.5 bg-[#141a18] border border-[#1e2624] text-[#e87a24]">
              <Layers size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#e5ece8] font-mono">
                Route Frequency
              </h3>
              <p className="text-[11px] font-mono text-[#53625b]">Most requested resource paths</p>
            </div>
          </div>

          <div className="space-y-2">
            {topPages.length > 0 ? (
              topPages.map((p) => (
                <div
                  key={p.path}
                  className="flex items-center justify-between p-2.5 bg-[#101415] border border-[#1e2624] text-xs font-mono"
                >
                  <span className="text-[#81918a] truncate max-w-[240px]">
                    {p.path === "/" ? "/ (OVERVIEW)" : p.path}
                  </span>
                  <span className="font-semibold text-[#e87a24]">
                    {p.count} REQUESTS
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs font-mono text-[#53625b] py-4 text-center">NO ROUTE RECORDS DETECTED.</p>
            )}
          </div>
        </div>

        {/* Recent Visitors */}
        <div className="bg-[#0c0f10] border border-[#1e2624] p-6">
          <div className="flex items-center space-x-3 mb-5 pb-3 border-b border-[#1e2624]">
            <div className="p-1.5 bg-[#141a18] border border-[#1e2624] text-[#e87a24]">
              <Eye size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#e5ece8] font-mono">
                Transmission Ingestion
              </h3>
              <p className="text-[11px] font-mono text-[#53625b]">Incoming connection requests</p>
            </div>
          </div>

          <div className="space-y-2">
            {recentVisitors.length > 0 ? (
              recentVisitors.map((visit) => (
                <div
                  key={visit.id}
                  className="flex justify-between items-center p-2.5 bg-[#101415] border border-[#1e2624] text-xs font-mono"
                >
                  <div className="flex flex-col">
                    <span className="text-[#e5ece8]">
                      {visit.path === "/" ? "/" : visit.path}
                    </span>
                    <span className="text-[#53625b] text-[10px] flex items-center mt-0.5">
                      <MapPin size={10} className="mr-1 text-[#e87a24]" />
                      {visit.city || "Unknown City"}, {visit.country || "Unknown"}
                      {visit.device ? ` · ${visit.device}` : ""}
                      {visit.browser ? ` / ${visit.browser}` : ""}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#81918a]">
                    {new Date(visit.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-[#53625b] font-mono text-xs text-center py-4">NO TELEMETRY RECORDED.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Brain, BriefcaseIcon, CalendarClock, LineChart, Sparkles, TrendingDown, TrendingUp } from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import useMediaQuery from "@/hooks/use-media-query";

const DEMAND = {
  HIGH: { label: "High", width: "w-full", bar: "bg-success", text: "text-success" },
  MEDIUM: { label: "Medium", width: "w-2/3", bar: "bg-foreground", text: "text-foreground" },
  LOW: { label: "Low", width: "w-1/3", bar: "bg-destructive", text: "text-destructive" },
};

const OUTLOOK = {
  POSITIVE: { label: "Positive", icon: TrendingUp, text: "text-success", chip: "bg-success/10" },
  NEUTRAL: { label: "Neutral", icon: LineChart, text: "text-foreground", chip: "bg-foreground/10" },
  NEGATIVE: { label: "Negative", icon: TrendingDown, text: "text-destructive", chip: "bg-destructive/10" },
};

const SERIES = [
  { key: "min", name: "Min", color: "hsl(45 3% 30%)" },
  { key: "median", name: "Median", color: "hsl(45 3% 55%)" },
  { key: "max", name: "Max", color: "hsl(48 7% 86%)" },
];

function StatCard({ label, icon: Icon, iconClass, chipClass, children, delay }) {
  return (
    <Card className="glow-border animate-fade-up" style={{ animationDelay: `${delay}ms` }}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <span className={cn("grid h-9 w-9 place-items-center rounded-xl", chipClass ?? "bg-primary/10")}>
          <Icon className={cn("h-4 w-4", iconClass ?? "text-primary")} />
        </span>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function SalaryTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="border border-border bg-popover p-3 text-sm shadow-xl">
      <p className="mb-1 font-semibold">{label}</p>
      {payload.map((item) => (
        <p key={item.dataKey} className="flex items-center gap-2 text-muted-foreground">
          <span className="h-2 w-2 rounded-full" style={{ background: item.color }} />
          {item.name}: <span className="font-mono text-foreground">${item.value}K</span>
        </p>
      ))}
    </div>
  );
}

export default function DashboardView({ insights }) {
  // phones: horizontal bars, role names readable on the left instead of overlapping
  const narrow = useMediaQuery("(max-width: 639px)");
  const salaryData = insights.salaryRanges.map((r) => ({
    name: r.role,
    min: Math.round(r.min / 1000),
    max: Math.round(r.max / 1000),
    median: Math.round(r.median / 1000),
  }));

  const outlook = OUTLOOK[insights.marketOutlook] ?? OUTLOOK.NEUTRAL;
  const demand = DEMAND[insights.demandLevel] ?? DEMAND.MEDIUM;
  const OutlookIcon = outlook.icon;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Badge variant="outline" className="gap-1.5 rounded-full px-3 py-1 font-normal">
          <CalendarClock className="h-3.5 w-3.5" />
          Updated {format(new Date(insights.lastUpdated), "dd MMM yyyy")}
        </Badge>
        <Badge variant="outline" className="rounded-full px-3 py-1 font-normal">
          Next refresh {formatDistanceToNow(new Date(insights.nextUpdate), { addSuffix: true })}
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Market Outlook" icon={OutlookIcon} iconClass={outlook.text} chipClass={outlook.chip} delay={0}>
          <div className={cn("text-3xl font-bold tracking-tight", outlook.text)}>{outlook.label}</div>
          <p className="mt-1 text-xs text-muted-foreground">Overall hiring sentiment</p>
        </StatCard>

        <StatCard label="Industry Growth" icon={TrendingUp} delay={60}>
          <div className="text-3xl font-bold tracking-tight">
            {insights.growthRate.toFixed(1)}
            <span className="text-lg text-muted-foreground">%</span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#5f5e5a] to-white"
              style={{ width: `${Math.min(100, Math.max(4, insights.growthRate * 4))}%` }}
            />
          </div>
        </StatCard>

        <StatCard label="Demand Level" icon={BriefcaseIcon} delay={120}>
          <div className={cn("text-3xl font-bold tracking-tight", demand.text)}>{demand.label}</div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className={cn("h-full rounded-full", demand.bar, demand.width)} />
          </div>
        </StatCard>

        <StatCard label="Top Skills" icon={Brain} delay={180}>
          <div className="flex flex-wrap gap-1.5">
            {insights.topSkills.map((skill) => (
              <Badge key={skill} variant="secondary" className="rounded-full font-normal">
                {skill}
              </Badge>
            ))}
          </div>
        </StatCard>
      </div>

      <Card className="animate-fade-up [animation-delay:240ms]">
        <CardHeader>
          <CardTitle className="text-xl">Salary Ranges by Role</CardTitle>
          <CardDescription>Yearly compensation in thousands of USD</CardDescription>
        </CardHeader>
        <CardContent>
          <div style={{ height: narrow ? Math.max(260, salaryData.length * 64 + 60) : 380 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart key={narrow ? "v" : "h"} data={salaryData} barGap={narrow ? 2 : 4} layout={narrow ? "vertical" : "horizontal"} margin={narrow ? { left: 0, right: 8 } : { left: -12 }}>
                <CartesianGrid vertical={narrow} horizontal={!narrow} stroke="hsl(var(--border))" strokeDasharray="4 4" />
                {/* Recharts 2 only finds axes that are direct children — no fragments */}
                <XAxis
                  {...(narrow ? { type: "number", tickFormatter: (v) => `$${v}K` } : { dataKey: "name", interval: 0, tickFormatter: (v) => (v.length > 16 ? `${v.slice(0, 15)}…` : v) })}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: narrow ? 11 : 12 }}
                />
                <YAxis
                  {...(narrow
                    ? { type: "category", dataKey: "name", width: 92, interval: 0 } // long roles wrap onto two lines
                    : { tickFormatter: (v) => `$${v}K` })}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: narrow ? 11 : 12 }}
                />
                <Tooltip content={<SalaryTooltip />} cursor={{ fill: "hsl(var(--muted) / 0.4)" }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
                {SERIES.map((s) => (
                  <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color} radius={narrow ? [0, 4, 4, 0] : [6, 6, 0, 0]} maxBarSize={narrow ? 12 : 28} isAnimationActive={!narrow} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="animate-fade-up [animation-delay:300ms]">
          <CardHeader>
            <CardTitle className="text-xl">Key Industry Trends</CardTitle>
            <CardDescription>What is shaping your field right now</CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3">
              {insights.keyTrends.map((trend, i) => (
                <li key={i} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-primary/10 font-mono text-xs text-primary">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed">{trend}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        <Card className="animate-fade-up [animation-delay:360ms]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Sparkles className="h-5 w-5 text-primary" /> Recommended Skills
            </CardTitle>
            <CardDescription>Worth investing in next</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {insights.recommendedSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-primary/25 bg-primary/5 px-3 py-1.5 text-sm transition-colors hover:border-primary/60"
                >
                  {skill}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

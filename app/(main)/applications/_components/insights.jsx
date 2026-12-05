"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { analytics } from "@/lib/applications";

const day = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });

// Job-search analytics under the board: funnel, weekly activity, response time,
// and the skills the attached resumes miss most often (from the offline fit check).
export default function Insights({ apps }) {
  const sentCount = apps.filter((a) => a.status !== "WISHLIST").length;
  if (!sentCount) return null;
  const a = analytics(apps);
  const weekly = a.weekly.map((w) => ({ name: day(w.week), count: w.count }));
  const max = a.funnel[0].count || 1;

  return (
    <section aria-label="Job search insights" className="mt-10 grid gap-3 lg:grid-cols-3">
      {/* funnel */}
      <div className="glass p-5">
        <h2 className="label mb-4 text-foreground">Funnel</h2>
        <ol className="space-y-3">
          {a.funnel.map((f) => (
            <li key={f.label}>
              <div className="mb-1 flex items-baseline justify-between text-sm">
                <span>{f.label}</span>
                <span className="font-mono text-xs text-muted-foreground">
                  {f.count}
                  {f.rate != null && ` · ${f.rate}%`}
                </span>
              </div>
              <div className="h-2 bg-white/[0.06]">
                <div className="h-full bg-foreground transition-all" style={{ width: `${(f.count / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-5 border-t border-border pt-3 text-sm">
          <span className="font-display text-2xl">{a.avgResponseDays ?? "—"}</span>
          <span className="ml-2 text-muted-foreground">
            {a.avgResponseDays == null ? "avg. days to answer — move a card to Interview or Rejected to start tracking" : `avg. days to answer (${a.responses} answered)`}
          </span>
        </p>
      </div>

      {/* weekly activity */}
      <div className="glass p-5">
        <h2 className="label mb-4 text-foreground">Applications per week</h2>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekly} margin={{ left: -28, right: 4 }}>
              <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="4 4" />
              <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} interval={1} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.04)" }}
                contentStyle={{ background: "hsl(var(--background))", border: "1px solid hsl(var(--border))", borderRadius: 0, fontSize: 12 }}
                labelFormatter={(l) => `Week of ${l}`}
                formatter={(v) => [v, "Sent"]}
              />
              <Bar dataKey="count" fill="hsl(var(--foreground))" maxBarSize={28} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* skill gaps */}
      <div className="glass p-5">
        <h2 className="label mb-1 text-foreground">Skills to learn next</h2>
        <p className="mb-4 text-xs text-muted-foreground">
          {a.scored
            ? `Missing from your resume, across ${a.scored} active application${a.scored === 1 ? "" : "s"} with a fit score.`
            : "Attach a resume to applications to see which skills employers ask for that your resume lacks."}
        </p>
        {a.skillGaps.length > 0 ? (
          <ul className="space-y-2">
            {a.skillGaps.map((g) => (
              <li key={g.skill} className="flex items-center gap-3 text-sm">
                <span className="w-32 shrink-0 truncate">{g.skill}</span>
                <div className="h-1.5 flex-1 bg-white/[0.06]">
                  <div className="h-full bg-red-400/70" style={{ width: `${(g.count / a.scored) * 100}%` }} />
                </div>
                <span className="w-10 shrink-0 text-right font-mono text-xs text-muted-foreground">
                  {g.count}/{a.scored}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          a.scored > 0 && <p className="text-sm text-emerald-400">Your resumes cover every skill these jobs ask for.</p>
        )}
      </div>
    </section>
  );
}

import { useEffect, useState } from "react";
import { getAnalyticsSummary } from "./api/client";

export default function AnalyticsView() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getAnalyticsSummary()
      .then((data) => { if (active) setSummary(data); })
      .catch((err) => { if (active) setError(err.message || "Analytics are unavailable right now."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const weeklyFocus = summary?.weekly_focus || [];
  const maxMinutes = Math.max(1, ...weeklyFocus.map((item) => item.minutes || 0));

  return (
    <section className="page-stack">
      <div className="page-heading"><div><p className="eyebrow">Patterns, not pressure</p><h1>Analytics</h1></div></div>
      {loading ? <div className="surface-card analytics-state">Loading your analytics…</div> : error ? (
        <div className="surface-card analytics-state" role="alert"><p>{error}</p><button className="button button-secondary" type="button" onClick={() => window.location.reload()}>Retry</button></div>
      ) : (
        <>
          <div className="analytics-kpis">
            <article className="surface-card kpi-card"><span>Focus time · 7 days</span><strong>{summary?.focus_minutes || 0}<small> min</small></strong></article>
            <article className="surface-card kpi-card"><span>Completed sprints</span><strong>{summary?.completed_sprints || 0}</strong></article>
            <article className="surface-card kpi-card"><span>Tasks completed</span><strong>{summary?.completed_tasks || 0}<small> / {summary?.total_tasks || 0}</small></strong></article>
            <article className="surface-card kpi-card"><span>Completion rate</span><strong>{summary?.completion_rate || 0}<small>%</small></strong></article>
          </div>
          <article className="surface-card chart-card">
            <div className="card-heading"><div><p className="eyebrow">Last seven days</p><h2>Focus minutes</h2></div></div>
            {weeklyFocus.length === 0 || weeklyFocus.every((item) => !item.minutes) ? (
              <p className="empty-state">No focus sessions recorded yet.</p>
            ) : (
              <div className="bar-chart" role="img" aria-label="Focus minutes by day over the last seven days">
                {weeklyFocus.map((item) => {
                  const level = item.minutes ? Math.max(1, Math.ceil((item.minutes / maxMinutes) * 5)) : 0;
                  return <div className="chart-column" key={item.date} title={`${item.minutes} focus minutes on ${item.date}`}>
                    <span className="chart-value">{item.minutes}</span>
                    <div className="chart-bar-track"><span className={`chart-bar chart-bar-${level}`} /></div>
                    <span className="chart-label">{new Date(`${item.date}T12:00:00`).toLocaleDateString([], { weekday: "short" })}</span>
                  </div>;
                })}
              </div>
            )}
          </article>
        </>
      )}
    </section>
  );
}

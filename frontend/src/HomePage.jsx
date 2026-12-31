import { Link } from "react-router-dom";

const destinations = [
  { to: "/todos", icon: "✓", title: "Tasks & Todos", description: "Capture, prioritize, and finish your work." },
  { to: "/planner", icon: "◷", title: "Daily Planner", description: "Shape your day with intentional timeblocks." },
  { to: "/pomodoro", icon: "◎", title: "Focus Sprint", description: "Start a persistent, wall-clock focus session." },
  { to: "/fleeting", icon: "↯", title: "Fleeting Inbox", description: "Capture a thought, then triage it later." },
  { to: "/analytics", icon: "▥", title: "Analytics", description: "See your recent focus and completion trends." },
];

function localDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function HomePage({ tasks, thoughts, onSelectFocusTask }) {
  const openTasks = tasks.filter((task) => !task.complete).length;
  const completedTasks = tasks.filter((task) => task.complete).length;
  const today = new Date().toLocaleDateString();
  const todayKey = localDate();
  const activeTasks = tasks.filter((task) => !task.complete).slice(0, 3);
  const upcomingBlocks = tasks
    .filter((task) => !task.complete && task.scheduled_date >= todayKey && task.start_time)
    .sort((left, right) => `${left.scheduled_date} ${left.start_time}`.localeCompare(`${right.scheduled_date} ${right.start_time}`))
    .slice(0, 3);

  return (
    <section className="page-stack">
      <div className="page-heading">
        <div><p className="eyebrow">Your command hub · {today}</p><h1>Make room for focused work.</h1></div>
        <Link className="button button-primary home-primary-action" to="/todos">Add a task <span aria-hidden="true">＋</span></Link>
      </div>
      <div className="home-grid">
        <article className="surface-card home-summary">
          <div className="card-heading"><div><p className="eyebrow">At a glance</p><h2>Workspace pulse</h2></div></div>
          <div className="stat-row">
            <div><strong>{openTasks}</strong><span>Open tasks</span></div>
            <div><strong>{completedTasks}</strong><span>Completed</span></div>
            <div><strong>{thoughts.length}</strong><span>In inbox</span></div>
          </div>
          <Link className="text-link" to="/todos">Review your task deck <span aria-hidden="true">→</span></Link>
        </article>
        <article className="surface-card home-next">
          <div className="card-heading"><div><p className="eyebrow">A small next step</p><h2>Choose your mode</h2></div></div>
          <p className="muted-copy">Plan the day, clear a quick thought, or start a focused sprint.</p>
          <Link className="button button-primary" to="/pomodoro">Open Focus Sprint <span aria-hidden="true">→</span></Link>
        </article>
        <article className="surface-card home-list-panel">
          <div className="card-heading"><div><p className="eyebrow">Execution</p><h2>Active tasks</h2></div><Link className="text-link" to="/todos">All tasks →</Link></div>
          {activeTasks.length === 0 ? <p className="empty-state">No active tasks.</p> : (
            <div className="home-task-list">
              {activeTasks.map((task) => (
                <div className="home-task-row" key={task.id}>
                  <span className={`priority-chip priority-${task.priority || 2}`}>P{task.priority || 2}</span>
                  <span className="home-task-title">{task.title}</span>
                  <button className="button button-quiet" type="button" onClick={() => onSelectFocusTask(task)}>Focus</button>
                </div>
              ))}
            </div>
          )}
        </article>
        <article className="surface-card home-list-panel">
          <div className="card-heading"><div><p className="eyebrow">On the calendar</p><h2>Upcoming blocks</h2></div><Link className="text-link" to="/planner">Planner →</Link></div>
          {upcomingBlocks.length === 0 ? <p className="empty-state">No upcoming blocks.</p> : (
            <div className="home-task-list">
              {upcomingBlocks.map((task) => (
                <button className="home-block-row" type="button" key={task.id} onClick={() => onSelectFocusTask(task)}>
                  <time>{task.scheduled_date === todayKey ? task.start_time : `${task.scheduled_date} · ${task.start_time}`}</time>
                  <span>{task.title}</span><span aria-hidden="true">→</span>
                </button>
              ))}
            </div>
          )}
        </article>
        <div className="home-destinations">
          {destinations.map((item) => (
            <Link className="destination-card surface-card" to={item.to} key={item.to}>
              <span className="destination-icon" aria-hidden="true">{item.icon}</span>
              <span className="destination-copy"><strong>{item.title}</strong><small>{item.description}</small></span>
              <span className="destination-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

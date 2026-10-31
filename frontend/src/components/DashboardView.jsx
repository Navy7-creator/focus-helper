import { forwardRef, useImperativeHandle, useMemo, useRef, useState } from "react";
import PomodoroView from "./PomodoroView";
import QuickDumpBar from "./QuickDumpBar";
import FleetingDrawer from "./FleetingDrawer";
import TaskModal from "./TaskModal";
import ConvertThoughtModal from "./ConvertThoughtModal";

const DashboardView = forwardRef(function DashboardView({
  tasks,
  thoughts,
  activeFocusTask,
  onSelectFocusTask,
  onSessionComplete,
  onAddThought,
  onAddTask,
  onToggleComplete,
  onDeleteTask,
  onDeleteThought,
  onConvertToTask,
}, ref) {
  const [taskModal, setTaskModal] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [convertingThought, setConvertingThought] = useState(null);
  const quickDumpRef = useRef(null);
  const pomodoroRef = useRef(null);
  const today = new Date().toISOString().split("T")[0];

  const todayBlocks = useMemo(
    () => tasks
      .filter((task) => task.scheduled_date === today && task.start_time && !task.complete)
      .sort((a, b) => a.start_time.localeCompare(b.start_time)),
    [tasks, today],
  );
  const urgentTasks = tasks
    .filter((task) => !task.complete && Number(task.priority) >= 4)
    .slice(0, 4);
  const activeTasks = tasks.filter((task) => !task.complete).slice(0, 8);

  useImperativeHandle(ref, () => ({
    task: () => setTaskModal("task"),
    schedule: () => setTaskModal("schedule"),
    dump: () => quickDumpRef.current?.focus(),
    sprint: () => pomodoroRef.current?.toggle(),
  }), []);

  async function handleTaskSubmit(data) {
    await onAddTask(data);
    setTaskModal(null);
  }

  return (
    <div className="command-center">
      <section className="command-column command-column-left">
        <div className="command-card agenda-card">
          <div className="command-card-heading">
            <div>
              <span className="panel-kicker">Plan</span>
              <h2>Today&apos;s agenda</h2>
            </div>
            <button className="micro-button" onClick={() => setTaskModal("schedule")}>+ Schedule</button>
          </div>
          <div className="agenda-list">
            {todayBlocks.length === 0 ? (
              <p className="empty-state">No upcoming blocks.</p>
            ) : todayBlocks.map((task) => (
              <button className="agenda-item" key={task.id} onClick={() => onSelectFocusTask(task)}>
                <span className="agenda-time">{task.start_time}</span>
                <span className="agenda-title">{task.title}</span>
                <span className="agenda-focus">Focus</span>
              </button>
            ))}
          </div>
        </div>

        <div className="command-card">
          <div className="command-card-heading">
            <div>
              <span className="panel-kicker">Priority watch</span>
              <h2>Reminders</h2>
            </div>
            <span className="count-badge">{urgentTasks.length}</span>
          </div>
          <div className="compact-list">
            {urgentTasks.length === 0 ? (
              <p className="empty-state">No urgent deadlines.</p>
            ) : urgentTasks.map((task) => (
              <button className="compact-list-item" key={task.id} onClick={() => onSelectFocusTask(task)}>
                <span className={`priority-tag priority-${task.priority}`}>P{task.priority}</span>
                <span>{task.title}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="command-column command-column-center">
        <div className="command-card sprint-card">
          <div className="command-card-heading">
            <div>
              <span className="panel-kicker">Active sprint</span>
              <h2>Deep work hub</h2>
            </div>
            {activeFocusTask && <span className="focus-status">Pinned</span>}
          </div>
          <PomodoroView
            ref={pomodoroRef}
            activeFocusTask={activeFocusTask}
            onSessionComplete={onSessionComplete}
            compact
          />
        </div>
        <div className="command-card quick-dump-card">
          <QuickDumpBar onAddThought={onAddThought} />
        </div>
      </section>

      <section className="command-column command-column-right">
        <div className="command-card task-deck-card">
          <div className="command-card-heading">
            <div>
              <span className="panel-kicker">Execution</span>
              <h2>Active task deck</h2>
            </div>
            <button className="micro-button" onClick={() => setTaskModal("task")}>+ Task</button>
          </div>
          <div className="compact-task-list">
            {activeTasks.length === 0 ? (
              <p className="empty-state">No active tasks.</p>
            ) : activeTasks.map((task) => (
              <div className="compact-task-row" key={task.id}>
                <input
                  className="task-checkbox"
                  type="checkbox"
                  checked={Boolean(task.complete)}
                  onChange={() => onToggleComplete(task)}
                  aria-label={`Complete ${task.title}`}
                />
                <button className="compact-task-title" onClick={() => onSelectFocusTask(task)}>{task.title}</button>
                <span className={`priority-tag priority-${task.priority || 2}`}>P{task.priority || 2}</span>
                <button className="micro-icon-button" onClick={() => onDeleteTask(task.id)} title="Delete task">✕</button>
              </div>
            ))}
          </div>
        </div>
        <div className="command-card inbox-card">
          <div className="command-card-heading">
            <div><span className="panel-kicker">Capture</span><h2>Fleeting inbox</h2></div>
            <span className="count-badge">{thoughts.length}</span>
          </div>
          <QuickDumpBar ref={quickDumpRef} onAddThought={onAddThought} />
          <div className="inbox-preview">
            {thoughts.length === 0 ? <p className="empty-state">Nothing waiting in the wings.</p> : thoughts.slice(0, 4).map((thought) => (
              <div className="inbox-thought" key={thought.id}>
                <div><p>{thought.text}</p><small>{relativeTime(thought.capturedAt)}</small></div>
                <div className="inbox-thought-actions">
                  <button className="btn-primary btn-small" onClick={() => setConvertingThought(thought)}>Convert</button>
                  <button className="btn-ghost btn-small" onClick={() => onDeleteThought(thought.id)} aria-label="Delete thought">×</button>
                </div>
              </div>
            ))}
          </div>
          {thoughts.length > 4 && <button className="btn-ghost inbox-more" onClick={() => setDrawerOpen(true)}>View all thoughts →</button>}
        </div>
      </section>

      {taskModal && (
        <TaskModal
          mode={taskModal}
          onClose={() => setTaskModal(null)}
          onSubmit={handleTaskSubmit}
        />
      )}
      {drawerOpen && (
        <FleetingDrawer
          thoughts={thoughts}
          onClose={() => setDrawerOpen(false)}
          onDeleteThought={onDeleteThought}
          onConvertToTask={onConvertToTask}
        />
      )}
      {convertingThought && (
        <ConvertThoughtModal
          thought={convertingThought}
          onClose={() => setConvertingThought(null)}
          onSubmit={async (task) => {
            await onConvertToTask(convertingThought, task);
            setConvertingThought(null);
          }}
        />
      )}
    </div>
  );
});

function relativeTime(value) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export default DashboardView;

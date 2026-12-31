import { useCallback, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Header from "./Header";
import AppNav from "./AppNav";
import QuickCaptureBar from "./QuickCaptureBar";
import AuthView from "./AuthView";
import HomePage from "./HomePage";
import TodosView from "./TodosView";
import PlannerView from "./PlannerView";
import PomodoroView from "./PomodoroView";
import ThoughtsView from "./ThoughtsView";
import AnalyticsView from "./AnalyticsView";
import { useAuth } from "./context/AuthContext";
import { AudioProvider, useAudioContext } from "./context/AudioContext";
import { createNote, createTodo, deleteNote, deleteTodo, getNotes, getTodos, updateTodo } from "./api/client";

const THEMES = ["nordic-slate", "cyberpunk-neon", "forest-matcha", "warm-espresso"];

function formatThought(item) {
  return { id: item.id, text: item.content, capturedAt: item.created_at };
}

function AppShell() {
  const { currentUser, authChecking, logout } = useAuth();
  const { stop: stopAudio } = useAudioContext();
  const [tasks, setTasks] = useState([]);
  const [thoughts, setThoughts] = useState([]);
  const [activeFocusTask, setActiveFocusTask] = useState(null);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [workspaceError, setWorkspaceError] = useState("");
  const [isSprintRunning, setIsSprintRunning] = useState(false);
  const [currentTheme, setCurrentTheme] = useState(() => {
    const saved = localStorage.getItem("focuskeeper_theme");
    return THEMES.includes(saved) ? saved : THEMES[0];
  });
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.setItem("focuskeeper_theme", currentTheme);
  }, [currentTheme]);

  const loadWorkspace = useCallback(async () => {
    if (!currentUser) return;
    setWorkspaceLoading(true);
    setWorkspaceError("");
    try {
      const [todoData, noteData] = await Promise.all([getTodos(), getNotes()]);
      setTasks(todoData);
      setThoughts(noteData.map(formatThought));
      const pinnedId = Number(localStorage.getItem(`focuskeeper_pinned_task_${currentUser.id}`));
      setActiveFocusTask((current) => {
        const taskId = current?.id || pinnedId;
        const pinnedTask = todoData.find((task) => task.id === taskId) || null;
        if (!pinnedTask) localStorage.removeItem(`focuskeeper_pinned_task_${currentUser.id}`);
        return pinnedTask;
      });
    } catch (error) {
      setWorkspaceError(error.message || "Unable to load workspace data.");
    } finally {
      setWorkspaceLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    const timeout = window.setTimeout(() => { void loadWorkspace(); }, 0);
    return () => window.clearTimeout(timeout);
  }, [loadWorkspace]);

  async function handleLogout() {
    stopAudio();
    try {
      await logout();
    } catch (error) {
      setWorkspaceError(`Signed out locally, but server logout could not be confirmed: ${error.message}`);
    } finally {
      if (currentUser) localStorage.removeItem(`focuskeeper_pinned_task_${currentUser.id}`);
      setTasks([]);
      setThoughts([]);
      setActiveFocusTask(null);
    }
  }

  function handleSelectFocusTask(task) {
    if (currentUser) {
      localStorage.setItem(`focuskeeper_pinned_task_${currentUser.id}`, String(task.id));
    }
    setActiveFocusTask(task);
    navigate("/pomodoro");
  }

  async function handleAddTask(data) {
    const created = await createTodo({
      title: data.title.trim(),
      description: data.description || "",
      priority: Number(data.priority) || 2,
      complete: false,
      scheduled_date: data.scheduled_date || null,
      start_time: data.start_time || null,
      estimated_pomodoros: Number(data.estimated_pomodoros) || 1,
    });
    setTasks((previous) => [...previous, created]);
    return created;
  }

  async function handleUpdateTask(task, changes) {
    const updated = { ...task, ...changes };
    await updateTodo(task.id, {
      title: updated.title,
      description: updated.description || "",
      priority: Number(updated.priority) || 2,
      complete: Boolean(updated.complete),
      scheduled_date: updated.scheduled_date || null,
      start_time: updated.start_time || null,
      estimated_pomodoros: Number(updated.estimated_pomodoros) || 1,
    });
    setTasks((previous) => previous.map((item) => item.id === task.id ? updated : item));
    if (activeFocusTask?.id === task.id) setActiveFocusTask(updated);
    return updated;
  }

  async function handleDeleteTask(id) {
    await deleteTodo(id);
    setTasks((previous) => previous.filter((item) => item.id !== id));
    if (activeFocusTask?.id === id) {
      if (currentUser) localStorage.removeItem(`focuskeeper_pinned_task_${currentUser.id}`);
      setActiveFocusTask(null);
    }
  }

  async function handleAddThought(text) {
    const created = await createNote(text);
    setThoughts((previous) => [formatThought(created), ...previous]);
  }

  async function handleDeleteThought(id) {
    await deleteNote(id);
    setThoughts((previous) => previous.filter((item) => item.id !== id));
  }

  async function handleConvertThought(thought, taskData) {
    await handleAddTask(taskData);
    await handleDeleteThought(thought.id);
  }

  const handleSessionComplete = useCallback((taskId) => {
    setTasks((previous) => previous.map((task) => task.id === taskId
      ? { ...task, actual_pomodoros: (task.actual_pomodoros || 0) + 1 }
      : task));
    setActiveFocusTask((task) => task?.id === taskId
      ? { ...task, actual_pomodoros: (task.actual_pomodoros || 0) + 1 }
      : task);
  }, []);

  if (authChecking) {
    return <div className="loading-state" role="status">Loading workspace...</div>;
  }

  if (!currentUser) {
    return (
      <div className="app-layout" data-theme={currentTheme}>
        <Header currentUser={null} currentTheme={currentTheme} onThemeChange={setCurrentTheme} />
        <main className="content-container auth-layout">
          {workspaceError && <p className="inline-error" role="alert">{workspaceError}</p>}
          <AuthView />
        </main>
      </div>
    );
  }

  return (
    <div className="app-layout" data-theme={currentTheme}>
      <Header
        currentUser={currentUser}
        onLogout={handleLogout}
        currentTheme={currentTheme}
        onThemeChange={setCurrentTheme}
      />
      <AppNav />
      {workspaceError && (
        <div className="workspace-error" role="alert">
          <span>{workspaceError}</span>
          <button className="button button-secondary" onClick={() => void loadWorkspace()}>Retry</button>
        </div>
      )}
      <PomodoroView
        activeFocusTask={activeFocusTask}
        onSessionComplete={handleSessionComplete}
        onRunningChange={setIsSprintRunning}
        isPomodoroRoute={location.pathname === "/pomodoro"}
      />
      {workspaceLoading ? (
        <main className="content-container"><p className="loading-state">Loading your workspace...</p></main>
      ) : (
        <main className="content-container">
          {(isSprintRunning || location.pathname === "/fleeting") && (
            <QuickCaptureBar
              onAddThought={handleAddThought}
              isSprintCapture={isSprintRunning}
            />
          )}
          <Routes>
              <Route path="/" element={(
                <HomePage
                  tasks={tasks}
                  thoughts={thoughts}
                  onSelectFocusTask={handleSelectFocusTask}
                />
              )} />
              <Route path="/todos" element={(
                <TodosView
                  tasks={tasks}
                  onAddTask={handleAddTask}
                  onUpdateTask={handleUpdateTask}
                  onDeleteTask={handleDeleteTask}
                  onSelectFocusTask={handleSelectFocusTask}
                />
              )} />
              <Route path="/planner" element={(
                <PlannerView
                  tasks={tasks}
                  onAddTask={handleAddTask}
                  onSelectFocusTask={handleSelectFocusTask}
                />
              )} />
              <Route path="/pomodoro" element={<PomodoroPage />} />
              <Route path="/fleeting" element={(
                <ThoughtsView
                  thoughts={thoughts}
                  onDeleteThought={handleDeleteThought}
                  onConvertToTask={handleConvertThought}
                />
              )} />
              <Route path="/analytics" element={<AnalyticsView />} />
              <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      )}
    </div>
  );
}

function PomodoroPage() {
  return <section className="sr-only" aria-live="polite">Focus timer controls are above this section.</section>;
}

export default function App() {
  return <BrowserRouter><AudioProvider><AppShell /></AudioProvider></BrowserRouter>;
}

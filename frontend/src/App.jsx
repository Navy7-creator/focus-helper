import { useEffect, useRef, useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import DashboardView from "./components/DashboardView";
import AuthView from "./components/authView";
import { createNote, createTodo, deleteNote, deleteTodo, getNotes, getTodos, updateTodo } from "./api/client";
import { useAuth } from "./context/AuthContext";
import TopUtilityBar from "./components/TopUtilityBar";

function formatThought(item) {
  return {
    id: item.id,
    text: item.content,
    capturedAt: item.created_at,
  };
}

function App() {
  const { currentUser, authChecking, logout } = useAuth();
  const [notes, setNotes] = useState([]);
  const [thoughts, setThoughts] = useState([]);
  const [activeFocusTask, setActiveFocusTask] = useState(null);
  const [currentTheme, setCurrentTheme] = useState(() => localStorage.getItem("focuskeeper_theme") || "nordic");
  const dashboardRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("focuskeeper_theme", currentTheme);
  }, [currentTheme]);

  useEffect(() => {
    if (!currentUser) return;

    Promise.all([getTodos(), getNotes()])
      .then(([todoData, noteData]) => {
        setNotes(todoData);
        setThoughts(noteData.map(formatThought));
      })
      .catch((error) => console.error("Failed to load workspace data:", error));
  }, [currentUser]);

  async function handleLogout() {
    try {
      await logout();
    } finally {
      setNotes([]);
      setThoughts([]);
      setActiveFocusTask(null);
    }
  }

  async function handleAddNote(newNote) {
    const data = {
      title: newNote.title || "Untitled Task",
      description: newNote.description || newNote.content || "",
      priority: Number(newNote.priority) || 2,
      complete: false,
      scheduled_date: newNote.scheduled_date || null,
      start_time: newNote.start_time || null,
      estimated_pomodoros: Number(newNote.estimated_pomodoros) || 1,
    };

    try {
      const createdNote = await createTodo(data);
      setNotes((previous) => [...previous, createdNote]);
    } catch (error) {
      console.error("Unable to save todo:", error);
      throw error;
    }
  }

  async function handleDeleteNote(id) {
    try {
      await deleteTodo(id);
      setNotes((previous) => previous.filter((item) => item.id !== id));
    } catch (error) {
      console.error("Unable to delete todo:", error);
    }
  }

  async function handleToggleComplete(task) {
    const updatedStatus = !task.complete;
    setNotes((previous) =>
      previous.map((item) => (item.id === task.id ? { ...item, complete: updatedStatus } : item)),
    );

    try {
      await updateTodo(task.id, {
        title: task.title,
        description: task.description,
        priority: task.priority,
        complete: updatedStatus,
        scheduled_date: task.scheduled_date,
        start_time: task.start_time,
        estimated_pomodoros: task.estimated_pomodoros,
      });
    } catch (error) {
      console.error("Failed to update status on server:", error);
    }
  }

  function handleSessionComplete(taskId) {
    setNotes((previous) =>
      previous.map((task) =>
        task.id === taskId
          ? { ...task, actual_pomodoros: (task.actual_pomodoros || 0) + 1 }
          : task,
      ),
    );
  }

  async function handleDeleteThought(id) {
    try {
      await deleteNote(id);
      setThoughts((previous) => previous.filter((thought) => thought.id !== id));
    } catch (error) {
      console.error("Unable to delete thought:", error);
    }
  }

  async function handleAddThought(text) {
    try {
      const created = await createNote(text);
      setThoughts((previous) => [formatThought(created), ...previous]);
    } catch (error) {
      console.error("Unable to save thought:", error);
      throw error;
    }
  }

  async function handleConvertToTask(thought, taskData) {
    await handleAddNote(taskData);
    await handleDeleteThought(thought.id);
  }

  if (authChecking) {
    return <div className="loading-state">Loading workspace...</div>;
  }

  if (!currentUser) {
    return (
      <div className="app-layout">
        <Header currentUser={null} />
        <AuthView />
        <Footer />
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
      <TopUtilityBar
        onAction={(action) => dashboardRef.current?.[action]()}
      />

      <main className="content-container">
        <DashboardView
          ref={dashboardRef}
          tasks={notes}
          thoughts={thoughts}
          activeFocusTask={activeFocusTask}
          onSelectFocusTask={setActiveFocusTask}
          onSessionComplete={handleSessionComplete}
          onAddThought={handleAddThought}
          onAddTask={handleAddNote}
          onToggleComplete={handleToggleComplete}
          onDeleteTask={handleDeleteNote}
          onDeleteThought={handleDeleteThought}
          onConvertToTask={handleConvertToTask}
        />
      </main>
      <Footer />
    </div>
  );
}

export default App;

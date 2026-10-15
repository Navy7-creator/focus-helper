import { useEffect, useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import Navigation from "./components/Navigation";
import PomodoroView from "./components/PomodoroView";
import ThoughtsView from "./components/ThoughtsView";
import TodosView from "./components/TodosView";
import PlannerView from "./components/plannerView";
import AuthView from "./components/authView";
import { createNote, createTodo, deleteNote, deleteTodo, getNotes, getTodos, updateTodo } from "./api/client";
import { useAuth } from "./context/AuthContext";

function formatThought(item) {
  return {
    id: item.id,
    text: item.content,
    time: new Date(item.created_at).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

function App() {
  const { currentUser, authChecking, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("all");
  const [notes, setNotes] = useState([]);
  const [thoughts, setThoughts] = useState([]);
  const [activeFocusTask, setActiveFocusTask] = useState(null);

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
      setNotes((previous) => [...previous, { ...data, id: Date.now() }]);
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

  async function handleAddThought(text) {
    try {
      const created = await createNote(text);
      setThoughts((previous) => [formatThought(created), ...previous]);
    } catch (error) {
      console.error("Unable to save thought:", error);
      setThoughts((previous) => [
        { id: Date.now(), text, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
        ...previous,
      ]);
    }
  }

  async function handleDeleteThought(id) {
    try {
      await deleteNote(id);
      setThoughts((previous) => previous.filter((thought) => thought.id !== id));
    } catch (error) {
      console.error("Unable to delete thought:", error);
    }
  }

  async function handleConvertToTask(thought, taskData) {
    await handleAddNote(taskData);
    await handleDeleteThought(thought.id);
  }

  if (authChecking) {
    return <div style={{ textAlign: "center", marginTop: "120px", color: "#64748b" }}>Loading workspace...</div>;
  }

  if (!currentUser) {
    return (
      <div className="app-layout">
        <Header />
        <AuthView />
        <Footer />
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Header />
      <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "14px", padding: "8px 24px", background: "rgba(255, 255, 255, 0.03)", borderBottom: "1px solid rgba(255, 255, 255, 0.08)" }}>
        <span style={{ fontSize: "0.9rem" }}>
          Logged in as: <strong>{currentUser.username || currentUser}</strong>
        </span>
        <button onClick={handleLogout}>Log Out</button>
      </div>

      <main className="content-container">
        <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />

        <div style={{ display: activeTab === "all" || activeTab === "planner" ? "block" : "none" }}>
          <PlannerView
            tasks={notes}
            onAddTask={handleAddNote}
            onSelectFocusTask={(task) => {
              setActiveFocusTask(task);
              setActiveTab("pomodoro");
            }}
          />
        </div>
        <div style={{ display: activeTab === "all" || activeTab === "pomodoro" ? "block" : "none" }}>
          <PomodoroView activeFocusTask={activeFocusTask} onSessionComplete={handleSessionComplete} />
        </div>
        <div style={{ display: activeTab === "all" || activeTab === "thoughts" ? "block" : "none" }}>
          <ThoughtsView
            thoughts={thoughts}
            onAddThought={handleAddThought}
            onDeleteThought={handleDeleteThought}
            onConvertToTask={handleConvertToTask}
          />
        </div>
        <div style={{ display: activeTab === "all" || activeTab === "todos" ? "block" : "none" }}>
          <TodosView
            notes={notes}
            onAddNote={handleAddNote}
            onDeleteNote={handleDeleteNote}
            onToggleComplete={handleToggleComplete}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default App;

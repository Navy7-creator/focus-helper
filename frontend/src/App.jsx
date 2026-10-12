import { useState, useEffect } from "react";
import Header from "./Header";
import Footer from "./Footer";
import Navigation from "./components/Navigation";
import PomodoroView from "./components/PomodoroView";
import ThoughtsView from "./components/ThoughtsView";
import TodosView from "./components/TodosView";

const API_BASE = "http://127.0.0.1:8000";

function App() {
  const [activeTab, setActiveTab] = useState("all");
  const [notes, setNotes] = useState([]);
  const [thoughts, setThoughts] = useState([]);

  // 1. Fetch Todos & Fleeting Thoughts on mount
  useEffect(() => {
    // Fetch Todos
    fetch(`${API_BASE}/todos/`, { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error("Offline or auth needed");
        return res.json();
      })
      .then((data) => setNotes(data))
      .catch((err) => console.log("Task sync notice:", err.message));

    // Fetch Fleeting Thoughts from PostgreSQL
    fetch(`${API_BASE}/notes/`, { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error("Offline or auth needed");
        return res.json();
      })
      .then((data) => {
        const formatted = data.map((item) => ({
          id: item.id,
          text: item.content,
          time: new Date(item.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        }));
        setThoughts(formatted);
      })
      .catch((err) => console.log("Thoughts sync notice:", err.message));
  }, []);

  // 2. Add Todo to PostgreSQL
  async function handleAddNote(newNote) {
    try {
      const response = await fetch(`${API_BASE}/todos/todo`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: newNote.title || "Untitled Task",
          description: newNote.content,
          priority: Number(newNote.priority) || 2,
          complete: false,
        }),
      });

      if (response.ok) {
        const createdNote = await response.json();
        setNotes((prev) => [...prev, createdNote]);
      } else {
        setNotes((prev) => [
          ...prev,
          {
            id: Date.now(),
            title: newNote.title,
            description: newNote.content,
            priority: newNote.priority,
          },
        ]);
      }
    } catch {
      setNotes((prev) => [
        ...prev,
        {
          id: Date.now(),
          title: newNote.title,
          description: newNote.content,
          priority: newNote.priority,
        },
      ]);
    }
  }

  // 3. Delete Todo from PostgreSQL
  async function handleDeleteNote(id) {
  try {
    const response = await fetch(`${API_BASE}/todos/todo/${id}`, {
      method: "DELETE",
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error(`Delete failed: ${response.status}`);
    }

    setNotes((prev) => prev.filter((item) => item.id !== id));
  } catch (err) {
    console.error("Unable to delete todo:", err);
  }
}
  // 4. Save Fleeting Thought to PostgreSQL
  async function handleAddThought(text) {
    try {
      const response = await fetch(`${API_BASE}/notes/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content: text }),
      });

      if (response.ok) {
        const created = await response.json();
        setThoughts((prev) => [
          {
            id: created.id,
            text: created.content,
            time: new Date(created.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          },
          ...prev,
        ]);
      } else {
        // Fallback for offline/preview
        setThoughts((prev) => [
          {
            id: Date.now(),
            text,
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
          ...prev,
        ]);
      }
    } catch {
      setThoughts((prev) => [
        {
          id: Date.now(),
          text,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
        ...prev,
      ]);
    }
  }

  // 5. Delete Fleeting Thought from PostgreSQL
  async function handleDeleteThought(id) {
  try {
    const response = await fetch(`${API_BASE}/notes/${id}`, {
      method: "DELETE",
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error(`Delete failed: ${response.status}`);
    }

    setThoughts((prev) => prev.filter((thought) => thought.id !== id));
  } catch (err) {
    console.error("Unable to delete thought:", err);
  }
}

  return (
    <div className="app-layout">
      <Header />
      <main className="content-container">
        <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Kept mounted via display:none so the timer never resets on tab switch */}
        <div style={{ display: activeTab === "all" || activeTab === "pomodoro" ? "block" : "none" }}>
          <PomodoroView />
        </div>

        <div style={{ display: activeTab === "all" || activeTab === "thoughts" ? "block" : "none" }}>
          <ThoughtsView
            thoughts={thoughts}
            onAddThought={handleAddThought}
            onDeleteThought={handleDeleteThought}
          />
        </div>

        <div style={{ display: activeTab === "all" || activeTab === "todos" ? "block" : "none" }}>
          <TodosView
            notes={notes}
            onAddNote={handleAddNote}
            onDeleteNote={handleDeleteNote}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default App;
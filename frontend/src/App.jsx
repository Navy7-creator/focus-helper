import React, { useState, useEffect } from "react";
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

  // Fetch todos on load
  useEffect(() => {
    fetch(`${API_BASE}/todos/`, { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error("Offline or auth needed");
        return res.json();
      })
      .then((data) => setNotes(data))
      .catch((err) => console.log("Task sync notice:", err.message));
  }, []);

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
          { id: Date.now(), title: newNote.title, description: newNote.content, priority: newNote.priority },
        ]);
      }
    } catch {
      setNotes((prev) => [
        ...prev,
        { id: Date.now(), title: newNote.title, description: newNote.content, priority: newNote.priority },
      ]);
    }
  }

  async function handleDeleteNote(id) {
    try {
      await fetch(`${API_BASE}/todos/todo/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
    } catch (err) {
      console.log("Deleted locally:", err);
    }
    setNotes((prev) => prev.filter((item) => item.id !== id));
  }

  function handleAddThought(text) {
    setThoughts((prev) => [
      {
        id: Date.now(),
        text,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
      ...prev,
    ]);
  }

  function handleDeleteThought(id) {
    setThoughts((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <div className="app-layout">
      <Header />
      <main className="content-container">
        <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />

        {(activeTab === "all" || activeTab === "pomodoro") && <PomodoroView />}

        {(activeTab === "all" || activeTab === "thoughts") && (
          <ThoughtsView
            thoughts={thoughts}
            onAddThought={handleAddThought}
            onDeleteThought={handleDeleteThought}
          />
        )}

        {(activeTab === "all" || activeTab === "todos") && (
          <TodosView
            notes={notes}
            onAddNote={handleAddNote}
            onDeleteNote={handleDeleteNote}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}

export default App;
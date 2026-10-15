function Navigation({ activeTab, setActiveTab }) {
  const tabs = [
    { id: "all", label: "All-In-One Workspace" },
    { id: "planner", label: "📅 Daily Planner" },
    { id: "pomodoro", label: "⏱ Pomodoro Focus" },
    { id: "todos", label: "✓ Tasks & Todos" },
    { id: "thoughts", label: "⚡ Fleeting Thoughts" },
  ];

  return (
    <nav className="tab-navigation">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`nav-btn ${activeTab === tab.id ? "active" : ""}`}
          onClick={() => setActiveTab(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}

export default Navigation;
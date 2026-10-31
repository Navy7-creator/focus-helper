function Navigation({ activeTab, setActiveTab }) {
  const tabs = [
    { id: "todos", label: "✓ Task Deck" },
    { id: "pomodoro", label: "⏱ Pomodoro Focus" },
    { id: "thoughts", label: "⚡ Fleeting Inbox" },
    { id: "planner", label: "📅 Daily Planner" },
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
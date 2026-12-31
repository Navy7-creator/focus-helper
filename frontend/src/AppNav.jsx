import { NavLink } from "react-router-dom";

const pages = [
  { to: "/", label: "Home", end: true },
  { to: "/todos", label: "Tasks" },
  { to: "/planner", label: "Planner" },
  { to: "/pomodoro", label: "Focus Sprint" },
  { to: "/fleeting", label: "Fleeting Inbox" },
  { to: "/analytics", label: "Analytics" },
];

export default function AppNav() {
  return (
    <nav className="app-nav" aria-label="Workspace">
      <div className="app-nav-inner">
        {pages.map((page) => (
          <NavLink
            key={page.to}
            to={page.to}
            end={page.end}
            className={({ isActive }) => `app-nav-link${isActive ? " active" : ""}`}
          >
            {page.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

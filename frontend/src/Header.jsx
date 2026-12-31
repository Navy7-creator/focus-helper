import ThemeSelector from "./ThemeSelector";
import { Link } from "react-router-dom";
import AudioControls from "./components/AudioControls";

function safeName(user) {
  const parts = [user?.first_name, user?.last_name]
    .filter((part) => typeof part === "string" && part.trim() && part.trim().toLowerCase() !== "string")
    .map((part) => part.trim());
  const username = typeof user?.username === "string" && user.username.trim().toLowerCase() !== "string"
    ? user.username.trim()
    : "";
  return parts.join(" ") || username || "User";
}

function initials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "U";
}

export default function Header({ currentUser, onLogout, currentTheme, onThemeChange }) {
  const name = currentUser ? safeName(currentUser) : "";
  return (
    <header className="app-header">
      <div className="header-container">
        <Link className="brand-lockup" to="/" aria-label="FocusKeeper home">
          <span className="brand-name">FocusKeeper</span>
          <span className="badge">Deep Work</span>
        </Link>
        <div className="header-account">
          <ThemeSelector value={currentTheme} onChange={onThemeChange} />
          {currentUser && (
            <div className="profile-widget">
              <span className="profile-avatar" aria-hidden="true">{initials(name)}</span>
              <span className="profile-name">{name}</span>
              <button className="logout-button" type="button" onClick={onLogout} title="Log out">Log out</button>
            </div>
          )}
        </div>
      </div>
      {currentUser && (
        <div className="audio-strip">
          <div className="audio-strip-inner"><AudioControls variant="strip" /></div>
        </div>
      )}
    </header>
  );
}

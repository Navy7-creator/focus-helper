
import CustomSelect from "./components/CustomSelect";
import { themes } from "./components/themeOptions";

function getInitials(user) {
  const name = user?.username || user || "?";
  return name.slice(0, 2).toUpperCase();
}

function Header({ currentUser, onLogout, currentTheme, onThemeChange }) {
  return (
    <header className="app-header">
      <div className="header-container">
        <div className="brand-lockup">
          <h1>FocusKeeper</h1>
          <span className="badge">Deep Work</span>
        </div>
        {currentUser && (
          <div className="header-account">
            <label className="theme-picker">
              <span className="sr-only">Theme</span>
              <CustomSelect value={currentTheme} onChange={onThemeChange} options={themes} aria-label="Theme" />
            </label>
            <div className="profile-widget">
              <span className="profile-avatar" aria-hidden="true">{getInitials(currentUser)}</span>
              <span className="profile-name">{currentUser.username || currentUser}</span>
              <button className="logout-button" onClick={onLogout} title="Log out">Log out</button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
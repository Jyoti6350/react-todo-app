function Header({ activeTasks, theme, onToggleTheme }) {
  return (
    <header className="app-header">
      <div>
        <p className="eyebrow">Personal productivity</p>
        <h1 id="app-title">TaskFlow</h1>
        <p className="header-copy">
          Plan, prioritize, and track daily work with a fast React task manager.
        </p>
      </div>

      <div className="header-actions">
        <span className="active-count">{activeTasks} active</span>
        <button className="ghost-button" type="button" onClick={onToggleTheme}>
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </button>
      </div>
    </header>
  );
}

export default Header;

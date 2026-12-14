import { Link } from "react-router-dom";
import { LogOut, Orbit } from "lucide-react";

export default function AppShell({ children, user, onLogout }) {
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <span className="brand-icon"><Orbit size={21} /></span>
          celestia<span className="brand-dot">.</span>
        </Link>
        <div className="nav-right">
          {user ? (
            <>
              <span className="welcome">Hi, {user.name.split(" ")[0]}</span>
              <button className="ghost-btn" onClick={onLogout}>
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <span className="nav-caption">Your personal birth chart</span>
          )}
        </div>
      </header>
      {children}
      <footer>
        Made for curious minds <span>&#10022;</span> Astrology insights are for entertainment and self-reflection.
      </footer>
    </div>
  );
}

import React from "react";
import { useAuth } from "../../context/AuthContext";
import ACControl from "./ACControl";
import TVControl from "./TVControl";
import LightControl from "./LightControl";
import "./Dashboard.css";

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="dashboard">
      <header className="dash-header">
        <div className="dash-header-left">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M3 12L12 3L21 12V21H15V15H9V21H3V12Z" fill="rgba(79,156,249,0.9)"/>
          </svg>
          <span className="dash-title">Home Dashboard</span>
        </div>
        <div className="dash-header-right">
          <span className="dash-user">👤 {user?.userName}</span>
          <button className="logout-btn" onClick={logout}>Sign Out</button>
        </div>
      </header>

      <main className="dash-main">
        <div className="room-label">🛋 Living Room</div>
        <div className="cards-grid">
          <ACControl />
          <TVControl />
          <LightControl />
        </div>
      </main>
    </div>
  );
}

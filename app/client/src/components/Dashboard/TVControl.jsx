import React, { useState, useEffect } from "react";
import axios from "axios";

const cfg = { withCredentials: true };

export default function TVControl() {
  const [tvState, setTvState] = useState(null); // null | "on" | "off"
  const [loading, setLoading] = useState("");

  useEffect(() => {
    axios.get("/api/ha/device-state", cfg)
      .then(({ data }) => { if (data.tv) setTvState(data.tv); })
      .catch(() => {});
  }, []);
  const [feedback, setFeedback] = useState("");

  const run = async (path, label) => {
    setLoading(label);
    setFeedback("");
    try {
      await axios.post(path, {}, cfg);
      setFeedback(`✓ ${label}`);
      setTimeout(() => setFeedback(""), 1500);
    } catch {
      setFeedback("⚠ Error");
      setTimeout(() => setFeedback(""), 1500);
    } finally {
      setLoading("");
    }
  };

  const key = (k, label) => run(`/api/ha/tv/key/${k}`, label);
  const media = (a, label) => run(`/api/ha/tv/media/${a}`, label);
  const script = (s, label) => run(`/api/ha/script/${s}`, label);

  const handleOn = () => { setTvState("on"); script("tv_power", "TV On"); };
  const handleOff = () => { setTvState("off"); script("tv_off", "TV Off"); };

  const busy = (label) => loading === label;
  const disabled = !!loading;

  const statusClass = tvState === "on" ? "status-on" : tvState === "off" ? "status-off" : "status-unknown";
  const statusLabel = tvState === "on" ? "On" : tvState === "off" ? "Off" : "—";

  return (
    <div className="card tv-card">
      <div className="card-header">
        <div className="card-icon tv-icon">📺</div>
        <div>
          <div className="card-title">Television</div>
          <div className="card-sub">Living Room</div>
        </div>
        {feedback
          ? <div className="feedback">{feedback}</div>
          : <div className={`device-status ${statusClass}`}>{statusLabel}</div>
        }
      </div>

      <div className="section-label">Power</div>
      <div className="btn-row">
        <button
          className={`action-btn on-btn ${busy("TV On") ? "busy" : ""}`}
          onClick={handleOn}
          disabled={disabled}
        >
          On
        </button>
        <button
          className={`action-btn off-btn ${busy("TV Off") ? "busy" : ""}`}
          onClick={handleOff}
          disabled={disabled}
        >
          Off
        </button>
      </div>

      <div className="section-label">Media</div>
      <div className="btn-row">
        <button className={`action-btn media-btn ${busy("Vol-") ? "busy" : ""}`} onClick={() => media("volume_down", "Vol-")} disabled={disabled}>🔉</button>
        <button className={`action-btn media-btn ${busy("Mute") ? "busy" : ""}`} onClick={() => key("KEYCODE_VOLUME_MUTE", "Mute")} disabled={disabled}>🔇</button>
        <button className={`action-btn media-btn ${busy("Play") ? "busy" : ""}`} onClick={() => media("play_pause", "Play")} disabled={disabled}>⏯</button>
        <button className={`action-btn media-btn ${busy("Vol+") ? "busy" : ""}`} onClick={() => media("volume_up", "Vol+")} disabled={disabled}>🔊</button>
      </div>

      <div className="section-label">Navigation</div>
      <div className="remote-pad">
        <div className="remote-row">
          <button className={`nav-btn ${busy("Up") ? "busy" : ""}`} onClick={() => key("DPAD_UP", "Up")} disabled={disabled}>▲</button>
        </div>
        <div className="remote-row">
          <button className={`nav-btn ${busy("Left") ? "busy" : ""}`} onClick={() => key("DPAD_LEFT", "Left")} disabled={disabled}>◀</button>
          <button className={`nav-btn ok-btn ${busy("OK") ? "busy" : ""}`} onClick={() => key("DPAD_CENTER", "OK")} disabled={disabled}>OK</button>
          <button className={`nav-btn ${busy("Right") ? "busy" : ""}`} onClick={() => key("DPAD_RIGHT", "Right")} disabled={disabled}>▶</button>
        </div>
        <div className="remote-row">
          <button className={`nav-btn ${busy("Down") ? "busy" : ""}`} onClick={() => key("DPAD_DOWN", "Down")} disabled={disabled}>▼</button>
        </div>
      </div>

      <div className="btn-row" style={{ marginTop: 4 }}>
        <button className={`action-btn nav-action ${busy("Home") ? "busy" : ""}`} onClick={() => key("HOME", "Home")} disabled={disabled}>🏠 Home</button>
        <button className={`action-btn nav-action ${busy("Back") ? "busy" : ""}`} onClick={() => key("BACK", "Back")} disabled={disabled}>↩ Back</button>
      </div>
    </div>
  );
}

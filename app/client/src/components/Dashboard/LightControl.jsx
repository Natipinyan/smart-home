import React, { useState, useEffect } from "react";
import axios from "axios";

export default function LightControl() {
  const [lights, setLights] = useState([]);
  const [states, setStates] = useState({});
  const [loading, setLoading] = useState("");

  useEffect(() => {
    axios.get("/api/ha/lights", { withCredentials: true })
      .then(({ data }) => {
        setLights(data);
        data.forEach(({ entity }) => fetchState(entity));
      })
      .catch(() => {});
  }, []);

  const fetchState = async (entity) => {
    try {
      const { data } = await axios.get(`/api/ha/switch/${entity}`, { withCredentials: true });
      setStates((prev) => ({ ...prev, [entity]: data.state }));
    } catch {}
  };

  const toggle = async (entity) => {
    setLoading(entity);
    const current = states[entity];
    const action = current === "on" ? "turn_off" : "turn_on";
    try {
      await axios.post(`/api/ha/switch/${entity}/${action}`, {}, { withCredentials: true });
      setStates((prev) => ({ ...prev, [entity]: action === "turn_on" ? "on" : "off" }));
    } catch {}
    setLoading("");
  };

  return (
    <div className="card light-card">
      <div className="card-header">
        <div className="card-icon light-icon">💡</div>
        <div>
          <div className="card-title">Lights</div>
          <div className="card-sub">All Rooms</div>
        </div>
      </div>

      <div className="lights-grid">
        {lights.map(({ entity, label, icon }) => {
          const isOn = states[entity] === "on";
          const busy = loading === entity;
          return (
            <button
              key={entity}
              className={`light-btn ${isOn ? "light-on" : "light-off"} ${busy ? "busy" : ""}`}
              onClick={() => toggle(entity)}
              disabled={busy || states[entity] == null}
            >
              <span className="light-btn-icon">{icon}</span>
              <span className="light-btn-label">{label}</span>
              <span className="light-btn-state">{states[entity] == null ? "..." : isOn ? "On" : "Off"}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

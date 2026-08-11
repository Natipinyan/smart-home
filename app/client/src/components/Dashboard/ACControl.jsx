import React, { useState, useEffect } from "react";
import axios from "axios";

const TEMPS = [18, 19, 20, 21, 22, 23, 24];
const FAN_SPEEDS = [1, 2, 3, 4, 5];

export default function ACControl() {
  const [acState, setAcState] = useState(null); // null | "on" | "off"
  const [activeTemp, setActiveTemp] = useState(null);
  const [activeFan, setActiveFan] = useState(null);
  const [loading, setLoading] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    axios.get("/api/ha/device-state", { withCredentials: true })
      .then(({ data }) => { if (data.ac) setAcState(data.ac); })
      .catch(() => {});
  }, []);

  const run = async (scriptName, label) => {
    setLoading(scriptName);
    setFeedback("");
    try {
      await axios.post(`/api/ha/script/${scriptName}`, {}, { withCredentials: true });
      setFeedback(`✓ ${label}`);
      setTimeout(() => setFeedback(""), 2000);
    } catch {
      setFeedback("⚠ Error");
      setTimeout(() => setFeedback(""), 2000);
    } finally {
      setLoading("");
    }
  };

  const handleOn = () => { setAcState("on"); run("ac_on", "AC On"); };
  const handleOff = () => { setAcState("off"); run("ac_off", "AC Off"); };

  const handleTemp = (temp) => {
    setActiveTemp(temp);
    setAcState("on");
    run(`ac_set_${temp}`, `${temp}°C`);
  };

  const handleFan = (speed) => {
    setActiveFan(speed);
    setAcState("on");
    run(`fan_speed_${speed}`, `Fan ${speed}`);
  };

  const statusClass = acState === "on" ? "status-on" : acState === "off" ? "status-off" : "status-unknown";
  const statusLabel = acState === "on" ? "On" : acState === "off" ? "Off" : "—";

  return (
    <div className="card ac-card">
      <div className="card-header">
        <div className="card-icon ac-icon">❄️</div>
        <div>
          <div className="card-title">Air Conditioner</div>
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
          className={`action-btn on-btn ${loading === "ac_on" ? "busy" : ""}`}
          onClick={handleOn}
          disabled={!!loading}
        >
          On
        </button>
        <button
          className={`action-btn off-btn ${loading === "ac_off" ? "busy" : ""}`}
          onClick={handleOff}
          disabled={!!loading}
        >
          Off
        </button>
      </div>

      <div className="section-label">Temperature</div>
      <div className="temp-row">
        <div className="temp-row-top">
          {TEMPS.slice(0, 4).map((t) => (
            <button
              key={t}
              className={`temp-btn ${activeTemp === t ? "active" : ""} ${loading === `ac_set_${t}` ? "busy" : ""}`}
              onClick={() => handleTemp(t)}
              disabled={!!loading}
            >
              {t}°
            </button>
          ))}
        </div>
        <div className="temp-row-bottom">
          {TEMPS.slice(4).map((t) => (
            <button
              key={t}
              className={`temp-btn ${activeTemp === t ? "active" : ""} ${loading === `ac_set_${t}` ? "busy" : ""}`}
              onClick={() => handleTemp(t)}
              disabled={!!loading}
            >
              {t}°
            </button>
          ))}
        </div>
      </div>

      <div className="section-label">Fan Speed</div>
      <div className="fan-row">
        {FAN_SPEEDS.map((s) => (
          <button
            key={s}
            className={`fan-btn ${activeFan === s ? "active" : ""} ${loading === `fan_speed_${s}` ? "busy" : ""}`}
            onClick={() => handleFan(s)}
            disabled={!!loading}
          >
            {s}
          </button>
        ))}
        <button
          className={`fan-btn fan-auto ${loading === "fan_power" ? "busy" : ""}`}
          onClick={() => run("fan_power", "Fan Mode")}
          disabled={!!loading}
          title="Fan Mode"
        >
          ⟳
        </button>
      </div>
    </div>
  );
}

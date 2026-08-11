const express = require("express");
const router = express.Router();
const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { authenticateToken } = require("../middleware/auth");

const haHeaders = () => ({
  Authorization: `Bearer ${process.env.HA_TOKEN}`,
  "Content-Type": "application/json",
});

const STATE_FILE = path.join(__dirname, "../device-state.json");

const readState = () => {
  try { return JSON.parse(fs.readFileSync(STATE_FILE, "utf8")); }
  catch { return { ac: null, tv: null }; }
};

const writeState = (update) => {
  const state = { ...readState(), ...update };
  fs.writeFileSync(STATE_FILE, JSON.stringify(state));
};

const STATE_MAP = {
  ac_on: { ac: "on" },
  ac_off: { ac: "off" },
  tv_power: { tv: "on" },
  tv_off: { tv: "off" },
};

router.get("/device-state", authenticateToken, (req, res) => {
  res.json(readState());
});

router.post("/script/:name", authenticateToken, async (req, res) => {
  try {
    await axios.post(
      `${process.env.HA_URL}/api/services/script/turn_on`,
      { entity_id: `script.${req.params.name}` },
      { headers: haHeaders() }
    );
    if (STATE_MAP[req.params.name]) writeState(STATE_MAP[req.params.name]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/tv/key/:key", authenticateToken, async (req, res) => {
  try {
    await axios.post(
      `${process.env.HA_URL}/api/services/remote/send_command`,
      { entity_id: "remote.my_tv", command: req.params.key },
      { headers: haHeaders() }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/tv/media/:action", authenticateToken, async (req, res) => {
  try {
    const serviceMap = {
      play_pause: "media_play_pause",
      volume_up: "volume_up",
      volume_down: "volume_down",
      mute: "volume_mute",
    };
    const service = serviceMap[req.params.action];
    if (!service) return res.status(400).json({ success: false });
    await axios.post(
      `${process.env.HA_URL}/api/services/media_player/${service}`,
      { entity_id: "media_player.my_tv" },
      { headers: haHeaders() }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/switch/:entity", authenticateToken, async (req, res) => {
  try {
    const { data } = await axios.get(
      `${process.env.HA_URL}/api/states/switch.${req.params.entity}`,
      { headers: haHeaders() }
    );
    res.json({ state: data.state });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/switch/:entity/:action", authenticateToken, async (req, res) => {
  try {
    const { action, entity } = req.params;
    if (!["turn_on", "turn_off", "toggle"].includes(action))
      return res.status(400).json({ success: false });
    await axios.post(
      `${process.env.HA_URL}/api/services/switch/${action}`,
      { entity_id: `switch.${entity}` },
      { headers: haHeaders() }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

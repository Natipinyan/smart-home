require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const path = require("path");

const app = express();

const isProd = process.env.NODE_ENV === "production";

if (!isProd) {
  app.use(cors({
    origin: (process.env.DEV_CORS_ORIGINS || "http://localhost:3200").split(",").map((o) => o.trim()),
    credentials: true,
  }));
}

app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/ha", require("./routes/ha"));

if (isProd) {
  const clientDist = path.join(__dirname, "../client/dist");
  app.use(express.static(clientDist));
  app.get("*", (req, res) => res.sendFile(path.join(clientDist, "index.html")));
}

const PORT = process.env.PORT || 3201;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

const jwt = require("jsonwebtoken");
const md5 = require("md5");
const { RateLimiterMemory } = require("rate-limiter-flexible");

const Salt = process.env.SALT;
const jwtSecret = process.env.JWT_SECRET_KEY;

const rateLimiter = new RateLimiterMemory({ points: 6, duration: 3 * 60 });

function encWithSalt(str) {
  return md5(Salt + str);
}

async function checkLogin(req, res, next) {
  let points = -3;
  try {
    const result = await rateLimiter.consume(req.ip, 1);
    points = result.remainingPoints;
  } catch {
    points = 0;
  }

  if (points <= 0) {
    res.statusCodeToSend = 429;
    res.responseData = { loggedIn: false, message: "Too many attempts, please wait a few minutes" };
    return next();
  }

  const { userName, password } = req.body;
  const hashedPassword = encWithSalt(password);

  if (userName !== process.env.ADMIN_USERNAME || hashedPassword !== process.env.ADMIN_PASSWORD_HASH) {
    res.statusCodeToSend = 401;
    res.responseData = { loggedIn: false, message: "Invalid username or password" };
    return next();
  }

  const token = jwt.sign({ userName }, jwtSecret, { expiresIn: "7d" });

  res.cookie("home_token", token, {
    httpOnly: true,
    secure: false,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    sameSite: "Lax",
  });

  res.statusCodeToSend = 200;
  res.responseData = { loggedIn: true, message: "Login successful" };
  return next();
}

function authenticateToken(req, res, next) {
  const token = req.cookies.home_token;
  if (!token) return res.status(401).json({ success: false, message: "Unauthorized" });

  try {
    req.user = jwt.verify(token, jwtSecret);
    next();
  } catch {
    return res.status(403).json({ success: false, message: "Invalid or expired token" });
  }
}

function logout(req, res) {
  res.clearCookie("home_token", { httpOnly: true, secure: false, sameSite: "Lax" });
  res.status(200).json({ success: true, message: "Logged out" });
}

module.exports = { checkLogin, authenticateToken, logout, encWithSalt };

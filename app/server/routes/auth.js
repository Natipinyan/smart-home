const express = require("express");
const router = express.Router();
const { checkLogin, authenticateToken, logout } = require("../middleware/auth");

router.post("/login", checkLogin, (req, res) => {
  res.status(res.statusCodeToSend).json({
    success: res.statusCodeToSend === 200,
    ...res.responseData,
  });
});

router.post("/logout", logout);

router.get("/check", authenticateToken, (req, res) => {
  res.json({ success: true, loggedIn: true, user: req.user });
});

module.exports = router;

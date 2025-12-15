const express = require("express");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const { query } = require("../db");

const router = express.Router();
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

router.post("/google", async (req, res) => {
  const { idToken } = req.body;

  try {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const email = payload.email;
    const name = payload.name;

    // 🔹 CHECK USER IN DB
    const [rows] = await query("SELECT id FROM users WHERE email = ?", [email]);

    let userId;
    if (rows.length === 0) {
      // 🔹 CREATE USER
      const [result] = await query(
        "INSERT INTO users (email, name) VALUES (?, ?)",
        [email, name]
      );
      userId = result.insertId;
    } else {
      userId = rows[0].id;
    }

    // 🔹 SIGN JWT WITH id
    const token = jwt.sign(
      { id: userId, email, name },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ token });
  } catch (err) {
    console.error(err);
    res.status(401).json({ message: "Invalid Google token" });
  }
});

module.exports = router;

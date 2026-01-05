const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("./gs");

const router = express.Router();
const JWT_KEY = process.env.JWT_SECRET || "galaxystore_dev_key";

router.post("/signup", (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: "Input tidak lengkap" });

  db.get(`SELECT id FROM users WHERE username=?`, [username], (err, exist) => {
    if (exist) return res.status(409).json({ message: "Username sudah ada" });

    const hash = bcrypt.hashSync(password, 10);
    db.run(
      `INSERT INTO users (username, password, role) VALUES (?, ?, ?)`,
      [username, hash, role || "user"],
      function () {
        res.status(201).json({ message: "Akun berhasil dibuat", uid: this.lastID });
      }
    );
  });
});

router.post("/signin", (req, res) => {
  const { username, password } = req.body;

  db.get(`SELECT * FROM users WHERE username=?`, [username], (err, user) => {
    if (!user) return res.status(401).json({ message: "Akun tidak ditemukan" });

    if (!bcrypt.compareSync(password, user.password))
      return res.status(401).json({ message: "Password salah" });

    const token = jwt.sign(
      { uid: user.id, role: user.role },
      JWT_KEY,
      { expiresIn: "1h" }
    );

    res.json({ token });
  });
});

module.exports = router;

const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("./gs");
const { verifyToken, onlyAdmin } = require("./middleware");

const router = express.Router();

router.get("/profile", verifyToken, (req, res) => {
  const { username } = req.body;
  if (!username) return res.status(400).json({ message: "Username kosong" });

  db.run(
    `UPDATE users SET username=? WHERE id=?`,
    [username, req.sessionUser.uid],
    function (err) {
      if (err) return res.status(409).json({ message: "Username sudah dipakai" });
      res.json({ message: "Profil diperbarui" });
    }
  );
});

router.patch("/password", verifyToken, (req, res) => {
  const { oldPwd, newPwd } = req.body;
  if (newPwd.length < 6)
    return res.status(400).json({ message: "Password terlalu pendek" });

  db.get(
    `SELECT password FROM users WHERE id=?`,
    [req.sessionUser.uid],
    (err, row) => {
      if (!bcrypt.compareSync(oldPwd, row.password))
        return res.status(400).json({ message: "Password lama salah" });

      const hash = bcrypt.hashSync(newPwd, 10);
      db.run(`UPDATE users SET password=? WHERE id=?`, [hash, req.sessionUser.uid]);
      res.json({ message: "Password diubah" });
    }
  );
});

router.get("/list", verifyToken, onlyAdmin, (req, res) => {
  let query = 'SELECT id, username, password, role, created_at FROM users';
  const params = [];

  if (req.query.sort_by === "created_at") {
    query += ` ORDER BY created_at ASC`;
  }

  if (req.query.limit) {
    query += ` LIMIT ?`;
    params.push(parseInt(req.query.limit));
  }

  db.all(query, params, (err, rows) => {
    if (err)
      return res.status(500).json({ message: "DB error" });

    res.json(rows);
  });
});

module.exports = router;

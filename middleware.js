const jwt = require("jsonwebtoken");
const JWT_KEY = process.env.JWT_SECRET || "galaxystore_dev_key";

function verifyToken(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: "Token diperlukan" });

  try {
    const decoded = jwt.verify(auth.split(" ")[1], JWT_KEY);
    req.sessionUser = decoded;
    next();
  } catch {
    res.status(401).json({ message: "Token invalid" });
  }
}

function onlyAdmin(req, res, next) {
  if (req.sessionUser.role !== "admin")
    return res.status(403).json({ message: "Akses admin saja" });
  next();
}

module.exports = { verifyToken, onlyAdmin };

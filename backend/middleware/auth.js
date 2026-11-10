const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const { JWT_SECRET } = require("../controllers/authController");

const usersPath = path.join(__dirname, "../db/users.json");

const auth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res
        .status(401)
        .json({ message: "No authentication token, access denied" });
    }

    const token = authHeader.split(" ")[1];
    const verified = jwt.verify(token, JWT_SECRET);

    const data = JSON.parse(fs.readFileSync(usersPath, "utf-8"));
    const user = data.users.find(u => u.id === verified.userId);

    if (!user) {
      return res
        .status(401)
        .json({ message: "User no longer exists" });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    res
      .status(401)
      .json({ message: "Token is not valid" });
  }
};

const verifyAdmin = (req, res, next) => {
  auth(req, res, () => {
    const role = req.user?.role ? req.user.role.toUpperCase() : "";
    if (role !== 'ADMIN') {
      return res
        .status(403)
        .json({ message: "Acceso dnegado: Se requieren privilegios de Administrador." });
    }
    next();
  });
}

module.exports = auth;
module.exports.verifyAdmin = verifyAdmin;

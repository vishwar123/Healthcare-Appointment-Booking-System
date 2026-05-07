const jwt = require("jsonwebtoken");
const store = require("../store");

const protect = (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = store.findById("users", decoded.id);
      if (!user) return res.status(401).json({ message: "Not authorized" });
      const { password, ...safeUser } = user;
      req.user = safeUser;
      return next();
    } catch (error) {
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  }
  return res.status(401).json({ message: "Not authorized, no token" });
};

const roleGuard = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: "Not authorized for this action" });
  }
  next();
};

module.exports = { protect, roleGuard };

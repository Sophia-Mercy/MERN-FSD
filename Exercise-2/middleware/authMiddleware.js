const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");

// 1. Authentication: verify cookie token and load fresh user from DB
const protect = async (req, res, next) => {
  try {
    const token = req.cookies && req.cookies.token;

    if (!token) {
      const error = new Error("Not authorized, please login");
      error.statusCode = 401;
      return next(error);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      const error = new Error("User no longer exists");
      error.statusCode = 401;
      return next(error);
    }

    req.user = user;
    next();
  } catch (error) {
    // TokenExpiredError and JsonWebTokenError are handled in errorMiddleware
    next(error);
  }
};

// 2. Authorization: check if user has required role (e.g., ADMIN)
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      const error = new Error("Access denied: ADMIN role required");
      error.statusCode = 403;
      return next(error);
    }
    next();
  };
};

// 3. Authorization: allow if accessing own profile OR if role is ADMIN
const ownProfileOrAdmin = (req, res, next) => {
  const isOwner = req.user._id.toString() === req.params.id;
  const isAdmin = req.user.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    const error = new Error(
      "Access denied: you can only access your own profile"
    );
    error.statusCode = 403;
    return next(error);
  }

  next();
};

module.exports = {
  protect,
  authorizeRoles,
  ownProfileOrAdmin,
};
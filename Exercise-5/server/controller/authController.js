const authServices = require("../service/authServices");
const generateToken = require("../utils/generateToken");

const register = async (req, res, next) => {
  try {
    const userData = await authServices.registerUser(req.body);
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: userData,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const userData = await authServices.loginUser(req.body);
    generateToken(res, userData._id);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: userData,
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    message: "User profile fetched",
    data: req.user,
  });
};

const logout = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

module.exports = { register, login, getMe, logout };
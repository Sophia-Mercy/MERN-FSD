const User = require("../model/userSchema");

const registerUser = async ({ name, email, password, age }) => {
  const normalizedEmail = email?.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    const err = new Error("Email already exists");
    err.statusCode = 409;
    throw err;
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    age,
    role: "USER",
  });

  const userObj = user.toObject();
  delete userObj.password;
  return userObj;
};

const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    const err = new Error("Email and password are required");
    err.statusCode = 400;
    throw err;
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    "+password"
  );
  if (!user) {
    const err = new Error("User not found with this email");
    err.statusCode = 404;
    throw err;
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    const err = new Error("Incorrect password");
    err.statusCode = 401;
    throw err;
  }

  const userObj = user.toObject();
  delete userObj.password;
  return userObj;
};

module.exports = { registerUser, loginUser };
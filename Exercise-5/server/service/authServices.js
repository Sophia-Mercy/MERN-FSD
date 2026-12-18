const User = require("../model/userSchema");

const registerUser = async ({ name, email, password, age }) => {
  if (!name || !email || !password || age === undefined || age === null || age === "") {
    const err = new Error("Validation failed");
    err.statusCode = 400;
    throw err;
  }

  const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (existing) {
    const err = new Error("Email already exists");
    err.statusCode = 409;
    throw err;
  }

  const user = await User.create({
    name,
    email,
    password,
    age,
    role: "USER",
  });

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    age: user.age,
    role: user.role,
  };
};

const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    const err = new Error("Email and password are required");
    err.statusCode = 400;
    throw err;
  }

  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select(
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

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    age: user.age,
    role: user.role,
  };
};

module.exports = { registerUser, loginUser };
const User = require("../model/userSchema");

const registerUser = async (userData) => {
  // Ignore any role sent in request body; always create as USER
  const user = new User({
    name: userData.name,
    email: userData.email,
    password: userData.password,
    age: userData.age,
    role: "USER",
  });

  await user.save();

  // Convert to plain object and remove password field from output
  const userObj = user.toObject();
  delete userObj.password;
  return userObj;
};

const loginUser = async (email, password) => {
  if (!email || !password) {
    const error = new Error("Email and password are required");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    "+password"
  );

  if (!user) {
    const error = new Error("User not found with this email");
    error.statusCode = 404;
    throw error;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const error = new Error("Incorrect password");
    error.statusCode = 401;
    throw error;
  }

  const userObj = user.toObject();
  delete userObj.password;
  return userObj;
};

module.exports = {
  registerUser,
  loginUser,
};
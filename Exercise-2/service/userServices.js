const mongoose = require("mongoose");
const User = require("../model/userSchema");

const getAllUsers = async () => {
  return await User.find().select("-password");
};

const getUserById = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid user id");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findById(id).select("-password");
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

const updateUserById = async (id, updateData, currentUserRole) => {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid user id");
    error.statusCode = 400;
    throw error;
  }

  // Check if body is empty
  if (!updateData || Object.keys(updateData).length === 0) {
    const error = new Error("No fields provided to update");
    error.statusCode = 400;
    throw error;
  }

  // Only ADMIN can change role; if USER sends role key at all, return 403
  if ("role" in updateData && currentUserRole !== "ADMIN") {
    const error = new Error("Only ADMIN can change a role");
    error.statusCode = 403;
    throw error;
  }

  const user = await User.findById(id).select("+password");
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  // Apply only allowed fields sent in request
  const allowedFields = ["name", "email", "password", "age", "role"];
  for (const key of Object.keys(updateData)) {
    if (allowedFields.includes(key)) {
      user[key] = updateData[key];
    }
  }

  // Using .save() triggers schema validation and pre("save") password hashing
  await user.save();

  const userObj = user.toObject();
  delete userObj.password;
  return userObj;
};

const deleteUserById = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid user id");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findByIdAndDelete(id);
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUserById,
  deleteUserById,
};
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, passwordRegex } = require('../model/userSchema');

const createError = (message, statusCode, errors = null) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (errors) err.errors = errors;
  return err;
};

const createUser = async (userData) => {
  const user = new User(userData);
  await user.validate(); // Validate plain-text password before hashing

  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(user.password, salt);

  const savedUser = await user.save();
  const userObj = savedUser.toObject();
  delete userObj.password;
  return userObj;
};

const getAllUsers = async () => {
  return await User.find().select('-password');
};

const getUserById = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createError('Invalid user ID', 400);
  }

  const user = await User.findById(id).select('-password');
  if (!user) {
    throw createError('User not found', 404);
  }
  return user;
};

const updateUser = async (id, updateData) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createError('Invalid user ID', 400);
  }

  if (!updateData || Object.keys(updateData).length === 0) {
    throw createError('Request body cannot be empty', 400);
  }

  // Validate and hash password if it is being updated
  if (updateData.password !== undefined) {
    if (!passwordRegex.test(updateData.password)) {
      throw createError('Validation failed', 400, [
        'Password must be at least 8 characters and contain uppercase, lowercase, and a special character',
      ]);
    }
    const salt = await bcrypt.genSalt(10);
    updateData.password = await bcrypt.hash(updateData.password, salt);
  }

  const updatedUser = await User.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  }).select('-password');

  if (!updatedUser) {
    throw createError('User not found', 404);
  }

  return updatedUser;
};

const deleteUser = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createError('Invalid user ID', 400);
  }

  const deletedUser = await User.findByIdAndDelete(id);
  if (!deletedUser) {
    throw createError('User not found', 404);
  }

  return deletedUser;
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
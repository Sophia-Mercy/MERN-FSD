const User = require("../model/userSchema");
const Request = require("../model/requestSchema");

const getAllUsersService = async () => {
  return await User.find().select("-password");
};

const getUserByIdService = async (id) => {
  return await User.findById(id).select("-password");
};

const getUserRequestsService = async (userId) => {
  return await Request.find({ user: userId }).sort({ createdAt: -1 });
};

const deleteUserAndRequestsService = async (userId) => {
  const deleteResult = await Request.deleteMany({ user: userId });
  await User.findByIdAndDelete(userId);
  return deleteResult.deletedCount;
};

module.exports = {
  getAllUsersService,
  getUserByIdService,
  getUserRequestsService,
  deleteUserAndRequestsService,
};
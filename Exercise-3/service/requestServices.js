const Request = require("../model/requestSchema");

const createRequestService = async (data) => {
  return await Request.create(data);
};

const getMyRequestsService = async (userId) => {
  return await Request.find({ user: userId }).sort({ createdAt: -1 });
};

const getAllRequestsService = async () => {
  return await Request.find()
    .populate("user", "name email role")
    .sort({ createdAt: -1 });
};

const getRequestByIdService = async (id) => {
  return await Request.findById(id)
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};

const findRawRequestByIdService = async (id) => {
  return await Request.findById(id);
};

module.exports = {
  createRequestService,
  getMyRequestsService,
  getAllRequestsService,
  getRequestByIdService,
  findRawRequestByIdService,
};
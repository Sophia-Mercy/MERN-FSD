const mongoose = require("mongoose");
const Request = require("../model/requestSchema");

const createError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

const findVisibleRequest = async (id, currentUser) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createError(400, "Invalid request id");
  }

  const request = await Request.findOne({ _id: id, isDeleted: { $ne: true } })
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");

  if (!request) {
    throw createError(404, "Request not found");
  }

  if (currentUser.role === "ADMIN" && request.status === "DRAFT") {
    throw createError(404, "Request not found");
  }

  return request;
};

const createDraft = async (body, userId) => {
  const { loanType, amount, tenureMonths, purpose } = body;

  const draft = await Request.create({
    user: userId,
    loanType,
    amount,
    tenureMonths,
    purpose,
    status: "DRAFT",
    isDeleted: false,
  });

  return Request.findById(draft._id)
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};

const getMyRequests = async (userId) => {
  return Request.find({ user: userId, isDeleted: { $ne: true } })
    .populate("user", "name email role")
    .populate("reviewedBy", "name email")
    .sort({ createdAt: -1 });
};

const getAllRequests = async () => {
  return Request.find({
    isDeleted: { $ne: true },
    status: { $ne: "DRAFT" },
  })
    .populate("user", "name email role")
    .populate("reviewedBy", "name email")
    .sort({ createdAt: -1 });
};

const getRequestById = async (id, currentUser) => {
  const request = await findVisibleRequest(id, currentUser);

  if (
    currentUser.role !== "ADMIN" &&
    !request.user._id.equals(currentUser._id)
  ) {
    throw createError(
      403,
      "Access denied: you can only access your own requests"
    );
  }

  return request;
};

const updateDraft = async (id, body, currentUser) => {
  const request = await findVisibleRequest(id, currentUser);

  if (!request.user._id.equals(currentUser._id)) {
    throw createError(
      403,
      "Access denied: only the owner can edit, submit, cancel or discard this request"
    );
  }

  if (request.status !== "DRAFT") {
    throw createError(409, "Only DRAFT requests can be edited");
  }

  const keys = Object.keys(body || {});
  if (keys.length === 0) {
    throw createError(400, "No fields provided to update");
  }

  const allowedKeys = ["loanType", "amount", "tenureMonths", "purpose"];
  const hasInvalidKey = keys.some((k) => !allowedKeys.includes(k));
  if (hasInvalidKey) {
    throw createError(
      400,
      "Only loanType, amount, tenureMonths and purpose can be edited"
    );
  }

  keys.forEach((key) => {
    request[key] = body[key];
  });

  await request.save();

  return Request.findById(request._id)
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};

const submitDraft = async (id, currentUser) => {
  const request = await findVisibleRequest(id, currentUser);

  if (!request.user._id.equals(currentUser._id)) {
    throw createError(
      403,
      "Access denied: only the owner can edit, submit, cancel or discard this request"
    );
  }

  if (request.status !== "DRAFT") {
    throw createError(409, "Only DRAFT requests can be submitted");
  }

  request.status = "PENDING";
  request.submittedAt = new Date();
  await request.save();

  return Request.findById(request._id)
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};

const discardDraft = async (id, currentUser) => {
  const request = await findVisibleRequest(id, currentUser);

  if (!request.user._id.equals(currentUser._id)) {
    throw createError(
      403,
      "Access denied: only the owner can edit, submit, cancel or discard this request"
    );
  }

  if (request.status !== "DRAFT") {
    throw createError(409, "Only DRAFT requests can be discarded");
  }

  request.isDeleted = true;
  request.deletedAt = new Date();
  await request.save();

  return null;
};

const cancelRequest = async (id, currentUser) => {
  const request = await findVisibleRequest(id, currentUser);

  if (!request.user._id.equals(currentUser._id)) {
    throw createError(
      403,
      "Access denied: only the owner can edit, submit, cancel or discard this request"
    );
  }

  if (request.status !== "PENDING") {
    throw createError(409, "Only PENDING requests can be cancelled");
  }

  request.status = "CANCELLED";
  await request.save();

  return Request.findById(request._id)
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};

const decideRequest = async (id, body, adminUser) => {
  const request = await findVisibleRequest(id, adminUser);

  if (request.status !== "PENDING") {
    throw createError(409, "Only PENDING requests can be approved or rejected");
  }

  const { status, remarks } = body || {};
  if (status !== "APPROVED" && status !== "REJECTED") {
    throw createError(400, "Status must be APPROVED or REJECTED");
  }

  const trimmedRemarks = typeof remarks === "string" ? remarks.trim() : "";

  if (status === "REJECTED" && !trimmedRemarks) {
    throw createError(400, "Remarks are required when rejecting a request");
  }

  if (trimmedRemarks.length > 300) {
    throw createError(400, "Remarks cannot exceed 300 characters");
  }

  request.status = status;
  request.reviewedBy = adminUser._id;
  request.reviewedAt = new Date();
  if (trimmedRemarks) {
    request.remarks = trimmedRemarks;
  }

  await request.save();

  return Request.findById(request._id)
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};

module.exports = {
  createDraft,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateDraft,
  submitDraft,
  discardDraft,
  cancelRequest,
  decideRequest,
};
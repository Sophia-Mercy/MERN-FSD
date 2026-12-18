const mongoose = require("mongoose");
const Request = require("../model/requestSchema");

const EDITABLE_FIELDS = ["loanType", "amount", "tenureMonths", "purpose"];

const makeError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

const ensureValidId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw makeError("Invalid request id", 400);
  }
};

const findActiveRequestById = async (id, populate = false) => {
  ensureValidId(id);
  let query = Request.findOne({ _id: id, isDeleted: { $ne: true } });
  if (populate) {
    query = query
      .populate("user", "name email role")
      .populate("reviewedBy", "name email");
  }
  const request = await query;
  if (!request) {
    throw makeError("Request not found", 404);
  }
  return request;
};

const createDraft = async (userId, payload) => {
  const { loanType, amount, tenureMonths, purpose } = payload;
  const created = await Request.create({
    user: userId,
    loanType,
    amount,
    tenureMonths,
    purpose,
    status: "DRAFT",
    isDeleted: false,
  });
  return created.populate("user", "name email role");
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
  const request = await findActiveRequestById(id, true);

  if (currentUser.role === "ADMIN" && request.status === "DRAFT") {
    throw makeError("Request not found", 404);
  }

  const isOwner = request.user._id.equals(currentUser._id);
  if (currentUser.role === "USER" && !isOwner) {
    throw makeError("Access denied: you can only access your own requests", 403);
  }

  return request;
};

const updateDraft = async (id, currentUser, body) => {
  const request = await findActiveRequestById(id);

  if (currentUser.role === "ADMIN" && request.status === "DRAFT") {
    throw makeError("Request not found", 404);
  }

  if (!request.user.equals(currentUser._id)) {
    throw makeError(
      "Access denied: only the owner can edit, submit, cancel or discard this request",
      403
    );
  }

  if (request.status !== "DRAFT") {
    throw makeError("Only DRAFT requests can be edited", 409);
  }

  const keys = Object.keys(body || {});
  if (keys.length === 0) {
    throw makeError("No fields provided to update", 400);
  }

  const invalidKeys = keys.filter((key) => !EDITABLE_FIELDS.includes(key));
  if (invalidKeys.length > 0) {
    throw makeError(
      "Only loanType, amount, tenureMonths and purpose can be edited",
      400
    );
  }

  keys.forEach((key) => {
    request[key] = body[key];
  });

  await request.save();
  return request.populate([
    { path: "user", select: "name email role" },
    { path: "reviewedBy", select: "name email" },
  ]);
};

const submitDraft = async (id, currentUser) => {
  const request = await findActiveRequestById(id);

  if (currentUser.role === "ADMIN" && request.status === "DRAFT") {
    throw makeError("Request not found", 404);
  }

  if (!request.user.equals(currentUser._id)) {
    throw makeError(
      "Access denied: only the owner can edit, submit, cancel or discard this request",
      403
    );
  }

  if (request.status !== "DRAFT") {
    throw makeError("Only DRAFT requests can be submitted", 409);
  }

  request.status = "PENDING";
  request.submittedAt = new Date();
  await request.save();
  return request.populate([
    { path: "user", select: "name email role" },
    { path: "reviewedBy", select: "name email" },
  ]);
};

const discardDraft = async (id, currentUser) => {
  const request = await findActiveRequestById(id);

  if (currentUser.role === "ADMIN" && request.status === "DRAFT") {
    throw makeError("Request not found", 404);
  }

  if (!request.user.equals(currentUser._id)) {
    throw makeError(
      "Access denied: only the owner can edit, submit, cancel or discard this request",
      403
    );
  }

  if (request.status !== "DRAFT") {
    throw makeError("Only DRAFT requests can be discarded", 409);
  }

  request.isDeleted = true;
  request.deletedAt = new Date();
  await request.save();
  return request;
};

const cancelRequest = async (id, currentUser) => {
  const request = await findActiveRequestById(id);

  if (currentUser.role === "ADMIN" && request.status === "DRAFT") {
    throw makeError("Request not found", 404);
  }

  if (!request.user.equals(currentUser._id)) {
    throw makeError(
      "Access denied: only the owner can edit, submit, cancel or discard this request",
      403
    );
  }

  if (request.status !== "PENDING") {
    throw makeError("Only PENDING requests can be cancelled", 409);
  }

  request.status = "CANCELLED";
  await request.save();
  return request.populate([
    { path: "user", select: "name email role" },
    { path: "reviewedBy", select: "name email" },
  ]);
};

const decideRequest = async (id, adminUser, body) => {
  const request = await findActiveRequestById(id);

  if (request.status === "DRAFT") {
    throw makeError("Request not found", 404);
  }

  if (request.status !== "PENDING") {
    throw makeError("Only PENDING requests can be approved or rejected", 409);
  }

  const { status, remarks } = body || {};
  if (status !== "APPROVED" && status !== "REJECTED") {
    throw makeError("Status must be APPROVED or REJECTED", 400);
  }

  const trimmedRemarks = typeof remarks === "string" ? remarks.trim() : "";
  if (status === "REJECTED" && !trimmedRemarks) {
    throw makeError("Remarks are required when rejecting a request", 400);
  }

  request.status = status;
  request.reviewedBy = adminUser._id;
  request.reviewedAt = new Date();
  if (trimmedRemarks) {
    request.remarks = trimmedRemarks;
  }

  await request.save();
  return request.populate([
    { path: "user", select: "name email role" },
    { path: "reviewedBy", select: "name email" },
  ]);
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
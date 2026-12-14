const mongoose = require("mongoose");
const {
  createRequestService,
  getMyRequestsService,
  getAllRequestsService,
  getRequestByIdService,
  findRawRequestByIdService,
} = require("../service/requestServices");

const handleValidationError = (err, res) => {
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

// POST /api/requests (USER)
const createRequest = async (req, res) => {
  try {
    const { loanType, amount, tenureMonths, purpose } = req.body;

    const newRequest = await createRequestService({
      user: req.user._id,
      loanType,
      amount,
      tenureMonths,
      purpose,
    });

    return res.status(201).json({
      success: true,
      message: "Request created successfully",
      data: newRequest,
    });
  } catch (err) {
    return handleValidationError(err, res);
  }
};

// GET /api/requests/my (USER)
const getMyRequests = async (req, res) => {
  try {
    const requests = await getMyRequestsService(req.user._id);
    return res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET /api/requests (ADMIN)
const getAllRequests = async (req, res) => {
  try {
    const requests = await getAllRequestsService();
    return res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET /api/requests/:id (Owner or ADMIN)
const getOneRequest = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request id",
      });
    }

    const request = await getRequestByIdService(id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    const isOwner = request.user._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "ADMIN";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Access denied: you can only access your own requests",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Request fetched successfully",
      data: request,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// PATCH /api/requests/:id (Owner only, PENDING only)
const updateRequestDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request id",
      });
    }

    const request = await findRawRequestByIdService(id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    if (request.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied: only the owner can edit or cancel this request",
      });
    }

    if (request.status !== "PENDING") {
      return res.status(409).json({
        success: false,
        message: `Request is already ${request.status} and cannot be changed`,
      });
    }

    const keys = Object.keys(req.body);
    if (keys.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields provided to update",
      });
    }

    const allowedFields = ["loanType", "amount", "tenureMonths", "purpose"];
    const hasInvalidField = keys.some((key) => !allowedFields.includes(key));
    if (hasInvalidField) {
      return res.status(400).json({
        success: false,
        message: "Only loanType, amount, tenureMonths and purpose can be edited",
      });
    }

    keys.forEach((key) => {
      request[key] = req.body[key];
    });

    await request.save();

    return res.status(200).json({
      success: true,
      message: "Request updated successfully",
      data: request,
    });
  } catch (err) {
    return handleValidationError(err, res);
  }
};

// PATCH /api/requests/:id/cancel (Owner only, PENDING only)
const cancelRequest = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request id",
      });
    }

    const request = await findRawRequestByIdService(id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    if (request.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied: only the owner can edit or cancel this request",
      });
    }

    if (request.status !== "PENDING") {
      return res.status(409).json({
        success: false,
        message: `Request is already ${request.status} and cannot be changed`,
      });
    }

    request.status = "CANCELLED";
    await request.save();

    return res.status(200).json({
      success: true,
      message: "Request cancelled successfully",
      data: {
        _id: request._id,
        status: request.status,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// PATCH /api/requests/:id/status (ADMIN only, PENDING only)
const decideRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request id",
      });
    }

    const request = await findRawRequestByIdService(id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    if (request.status !== "PENDING") {
      return res.status(409).json({
        success: false,
        message: `Request is already ${request.status} and cannot be changed`,
      });
    }

    const { status, remarks } = req.body;

    if (status !== "APPROVED" && status !== "REJECTED") {
      return res.status(400).json({
        success: false,
        message: "Status must be APPROVED or REJECTED",
      });
    }

    if (status === "REJECTED" && (!remarks || remarks.trim() === "")) {
      return res.status(400).json({
        success: false,
        message: "Remarks are required when rejecting a request",
      });
    }

    request.status = status;
    if (remarks !== undefined) {
      request.remarks = remarks;
    }
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();

    await request.save();

    const message =
      status === "APPROVED"
        ? "Request approved successfully"
        : "Request rejected successfully";

    return res.status(200).json({
      success: true,
      message,
      data: {
        _id: request._id,
        status: request.status,
        reviewedBy: request.reviewedBy,
        remarks: request.remarks,
        reviewedAt: request.reviewedAt,
      },
    });
  } catch (err) {
    return handleValidationError(err, res);
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getOneRequest,
  updateRequestDetails,
  cancelRequest,
  decideRequestStatus,
};
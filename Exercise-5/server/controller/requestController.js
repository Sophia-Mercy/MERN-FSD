const requestService = require("../service/requestServices");

const createDraft = async (req, res, next) => {
  try {
    const data = await requestService.createDraft(req.user._id, req.body);
    return res.status(201).json({
      success: true,
      message: "Draft created successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const getMyRequests = async (req, res, next) => {
  try {
    const data = await requestService.getMyRequests(req.user._id);
    return res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

const getAllRequests = async (req, res, next) => {
  try {
    const data = await requestService.getAllRequests();
    return res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
};

const getRequestById = async (req, res, next) => {
  try {
    const data = await requestService.getRequestById(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      message: "Request fetched successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const updateDraft = async (req, res, next) => {
  try {
    const data = await requestService.updateDraft(
      req.params.id,
      req.user,
      req.body
    );
    return res.status(200).json({
      success: true,
      message: "Draft updated successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const submitDraft = async (req, res, next) => {
  try {
    const data = await requestService.submitDraft(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      message: "Request submitted successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const discardDraft = async (req, res, next) => {
  try {
    const data = await requestService.discardDraft(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      message: "Draft discarded successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const cancelRequest = async (req, res, next) => {
  try {
    const data = await requestService.cancelRequest(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      message: "Request cancelled successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

const decideRequest = async (req, res, next) => {
  try {
    const data = await requestService.decideRequest(
      req.params.id,
      req.user,
      req.body
    );
    const message =
      data.status === "APPROVED"
        ? "Request approved successfully"
        : "Request rejected successfully";
    return res.status(200).json({
      success: true,
      message,
      data,
    });
  } catch (error) {
    next(error);
  }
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
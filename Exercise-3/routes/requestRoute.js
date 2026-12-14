const express = require("express");
const router = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getOneRequest,
  updateRequestDetails,
  cancelRequest,
  decideRequestStatus,
} = require("../controller/requestController");

router.post("/", protect, authorizeRoles("USER"), createRequest);
router.get("/my", protect, authorizeRoles("USER"), getMyRequests);
router.get("/", protect, authorizeRoles("ADMIN"), getAllRequests);

router.get("/:id", protect, getOneRequest);
router.patch("/:id", protect, updateRequestDetails);
router.patch("/:id/cancel", protect, cancelRequest);
router.patch("/:id/status", protect, authorizeRoles("ADMIN"), decideRequestStatus);

module.exports = router;
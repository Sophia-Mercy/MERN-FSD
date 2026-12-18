const express = require("express");
const { protect, authorizeRole } = require("../middleware/authMiddleware");
const {
  createDraft,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateDraft,
  submitDraft,
  discardDraft,
  cancelRequest,
  decideRequest,
} = require("../controller/requestController");

const router = express.Router();

router.use(protect);

// /my MUST be before /:id
router.get("/my", authorizeRole("USER"), getMyRequests);
router.post("/", authorizeRole("USER"), createDraft);
router.get("/", authorizeRole("ADMIN"), getAllRequests);

router.get("/:id", getRequestById);
router.patch("/:id", updateDraft);
router.patch("/:id/submit", submitDraft);
router.delete("/:id", discardDraft);
router.patch("/:id/cancel", cancelRequest);
router.patch("/:id/status", authorizeRole("ADMIN"), decideRequest);

module.exports = router;
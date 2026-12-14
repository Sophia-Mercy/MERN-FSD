const express = require("express");
const router = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  getAllUsers,
  getOneUser,
  getRequestsOfUser,
  deleteUser,
} = require("../controller/userController");

router.get("/", protect, authorizeRoles("ADMIN"), getAllUsers);
router.get("/:id", protect, authorizeRoles("ADMIN"), getOneUser);
router.get("/:id/requests", protect, authorizeRoles("ADMIN"), getRequestsOfUser);
router.delete("/:id", protect, authorizeRoles("ADMIN"), deleteUser);

module.exports = router;
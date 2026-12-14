const express = require("express");
const router = express.Router();
const userController = require("../controller/userController");
const {
  protect,
  authorizeRoles,
  ownProfileOrAdmin,
} = require("../middleware/authMiddleware");

router.get("/", protect, authorizeRoles("ADMIN"), userController.getAllUsers);
router.get("/:id", protect, ownProfileOrAdmin, userController.getUserById);
router.patch("/:id", protect, ownProfileOrAdmin, userController.updateUser);
router.delete(
  "/:id",
  protect,
  authorizeRoles("ADMIN"),
  userController.deleteUser
);

module.exports = router;
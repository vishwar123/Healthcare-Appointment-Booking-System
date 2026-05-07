const express = require("express");
const router = express.Router();
const {
  getAllDoctors,
  updateDoctorStatus,
  getAllUsers,
  getAllAppointments,
  deleteUser,
} = require("../controllers/adminController");
const { protect, roleGuard } = require("../middleware/authMiddleware");

router.get("/doctors", protect, roleGuard("admin"), getAllDoctors);
router.put("/doctors/:id", protect, roleGuard("admin"), updateDoctorStatus);
router.get("/users", protect, roleGuard("admin"), getAllUsers);
router.get("/appointments", protect, roleGuard("admin"), getAllAppointments);
router.delete("/users/:id", protect, roleGuard("admin"), deleteUser);

module.exports = router;

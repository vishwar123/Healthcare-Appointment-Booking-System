const express = require("express");
const router = express.Router();
const {
  getDoctors,
  getDoctor,
  updateDoctorProfile,
  updateAvailability,
} = require("../controllers/doctorController");
const { protect, roleGuard } = require("../middleware/authMiddleware");

router.get("/", getDoctors);
router.get("/:id", getDoctor);
router.put("/profile", protect, roleGuard("doctor"), updateDoctorProfile);
router.put("/availability", protect, roleGuard("doctor"), updateAvailability);

module.exports = router;

const express = require("express");
const router = express.Router();
const {
  bookAppointment,
  getMyAppointments,
  updateAppointmentStatus,
  cancelAppointment,
} = require("../controllers/appointmentController");
const { protect, roleGuard } = require("../middleware/authMiddleware");

router.post("/book", protect, roleGuard("patient"), bookAppointment);
router.get("/my", protect, getMyAppointments);
router.put("/:id/status", protect, roleGuard("doctor"), updateAppointmentStatus);
router.delete("/:id", protect, roleGuard("patient"), cancelAppointment);

module.exports = router;

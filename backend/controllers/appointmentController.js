const store = require("../store");

const bookAppointment = (req, res) => {
  try {
    const { doctorId, date, timeSlot, reason } = req.body;

    const doctor = store.findById("doctors", doctorId);
    if (!doctor || !doctor.isApproved) return res.status(404).json({ message: "Doctor not available" });

    const allAppts = store.findAll("appointments");
    const existing = allAppts.find(a => a.doctorId === doctorId && a.date === date && a.timeSlot === timeSlot && a.status !== "cancelled");
    if (existing) return res.status(400).json({ message: "This time slot is already booked" });

    const appointment = store.create("appointments", {
      patientId: req.user._id, doctorId, date, timeSlot, reason: reason || "", status: "pending",
    });

    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyAppointments = (req, res) => {
  try {
    let appointments;

    if (req.user.role === "patient") {
      appointments = store.find("appointments", { patientId: req.user._id });
      appointments = appointments.map(apt => {
        const doctor = store.findById("doctors", apt.doctorId);
        const docUser = doctor ? store.findById("users", doctor.userId) : null;
        return { ...apt, doctorId: doctor ? { ...doctor, userId: docUser ? { name: docUser.name, email: docUser.email } : null } : null };
      });
    } else if (req.user.role === "doctor") {
      const doctor = store.findOne("doctors", { userId: req.user._id });
      if (!doctor) return res.status(404).json({ message: "Doctor profile not found" });
      appointments = store.find("appointments", { doctorId: doctor._id });
      appointments = appointments.map(apt => {
        const patient = store.findById("users", apt.patientId);
        return { ...apt, patientId: patient ? { name: patient.name, email: patient.email, phone: patient.phone } : null };
      });
    }

    appointments.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateAppointmentStatus = (req, res) => {
  try {
    const appointment = store.findById("appointments", req.params.id);
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    const updated = store.updateById("appointments", req.params.id, { status: req.body.status });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const cancelAppointment = (req, res) => {
  try {
    const appointment = store.findById("appointments", req.params.id);
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });
    if (appointment.patientId !== req.user._id) return res.status(403).json({ message: "Not authorized" });

    const updated = store.updateById("appointments", req.params.id, { status: "cancelled" });
    res.json({ message: "Appointment cancelled" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { bookAppointment, getMyAppointments, updateAppointmentStatus, cancelAppointment };

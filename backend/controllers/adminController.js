const store = require("../store");

const getAllDoctors = (req, res) => {
  try {
    let doctors = store.findAll("doctors");
    doctors = doctors.map(doc => {
      const user = store.findById("users", doc.userId);
      return { ...doc, userId: user ? { _id: user._id, name: user.name, email: user.email, phone: user.phone } : null };
    });
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateDoctorStatus = (req, res) => {
  try {
    const doctor = store.findById("doctors", req.params.id);
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });

    const updated = store.updateById("doctors", req.params.id, { isApproved: req.body.isApproved });
    res.json({ message: "Doctor status updated", doctor: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllUsers = (req, res) => {
  try {
    const users = store.findAll("users").map(({ password, ...u }) => u);
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllAppointments = (req, res) => {
  try {
    let appointments = store.findAll("appointments");
    appointments = appointments.map(apt => {
      const patient = store.findById("users", apt.patientId);
      const doctor = store.findById("doctors", apt.doctorId);
      const docUser = doctor ? store.findById("users", doctor.userId) : null;
      return {
        ...apt,
        patientId: patient ? { name: patient.name, email: patient.email } : null,
        doctorId: doctor ? { ...doctor, userId: docUser ? { name: docUser.name, email: docUser.email } : null } : null,
      };
    });
    appointments.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteUser = (req, res) => {
  try {
    const user = store.findById("users", req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.role === "doctor") {
      store.deleteWhere("doctors", { userId: user._id });
    }
    store.deleteById("users", req.params.id);
    res.json({ message: "User removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAllDoctors, updateDoctorStatus, getAllUsers, getAllAppointments, deleteUser };

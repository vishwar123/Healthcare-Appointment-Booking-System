const store = require("../store");

const getDoctors = (req, res) => {
  try {
    const { specialization, search } = req.query;
    let doctors = store.find("doctors", { isApproved: true });

    if (specialization) {
      doctors = doctors.filter(d => d.specialization.toLowerCase().includes(specialization.toLowerCase()));
    }

    // Attach user info
    doctors = doctors.map(doc => {
      const user = store.findById("users", doc.userId);
      return { ...doc, userId: user ? { _id: user._id, name: user.name, email: user.email, phone: user.phone } : null };
    });

    if (search) {
      doctors = doctors.filter(d => d.userId?.name?.toLowerCase().includes(search.toLowerCase()));
    }

    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDoctor = (req, res) => {
  try {
    const doctor = store.findById("doctors", req.params.id);
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });

    const user = store.findById("users", doctor.userId);
    res.json({ ...doctor, userId: user ? { _id: user._id, name: user.name, email: user.email, phone: user.phone } : null });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateDoctorProfile = (req, res) => {
  try {
    const doctor = store.findOne("doctors", { userId: req.user._id });
    if (!doctor) return res.status(404).json({ message: "Doctor profile not found" });

    const { specialization, experience, fee, bio } = req.body;
    const updates = {};
    if (specialization) updates.specialization = specialization;
    if (experience !== undefined) updates.experience = Number(experience);
    if (fee !== undefined) updates.fee = Number(fee);
    if (bio !== undefined) updates.bio = bio;

    const updated = store.updateById("doctors", doctor._id, updates);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateAvailability = (req, res) => {
  try {
    const doctor = store.findOne("doctors", { userId: req.user._id });
    if (!doctor) return res.status(404).json({ message: "Doctor profile not found" });

    const updated = store.updateById("doctors", doctor._id, { availability: req.body.availability });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDoctors, getDoctor, updateDoctorProfile, updateAvailability };

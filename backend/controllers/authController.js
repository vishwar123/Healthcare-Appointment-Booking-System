const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const store = require("../store");

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const register = async (req, res) => {
  try {
    const { name, email, password, role, phone, specialization, experience, fee, bio } = req.body;

    if (store.findOne("users", { email })) {
      return res.status(400).json({ message: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = store.create("users", {
      name, email, password: hashedPassword, role: role || "patient", phone: phone || "",
    });

    if (role === "doctor") {
      store.create("doctors", {
        userId: user._id, specialization: specialization || "General",
        experience: Number(experience) || 0, fee: Number(fee) || 500,
        bio: bio || "", availability: [], isApproved: false,
      });
    }

    res.status(201).json({ _id: user._id, name: user.name, email: user.email, role: user.role, token: generateToken(user._id) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = store.findOne("users", { email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    res.json({ _id: user._id, name: user.name, email: user.email, role: user.role, token: generateToken(user._id) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = store.findById("users", req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const { password, ...safeUser } = user;
    let doctorProfile = null;
    if (user.role === "doctor") {
      doctorProfile = store.findOne("doctors", { userId: user._id });
    }
    res.json({ user: safeUser, doctorProfile });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { register, login, getProfile };

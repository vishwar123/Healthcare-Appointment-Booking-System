const bcrypt = require("bcryptjs");
const store = require("./store");

const seedAdmin = async () => {
  const existing = store.findOne("users", { email: "admin@healthcare.com" });
  if (existing) {
    console.log("Admin already exists!");
    return;
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash("admin123", salt);

  store.create("users", {
    name: "Admin",
    email: "admin@healthcare.com",
    password: hashedPassword,
    role: "admin",
    phone: "",
  });

  console.log("Admin created! Email: admin@healthcare.com Password: admin123");
};

seedAdmin();

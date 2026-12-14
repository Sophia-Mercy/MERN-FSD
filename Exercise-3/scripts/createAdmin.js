const dotenv = require("dotenv");
const connectDB = require("../config/db");
const User = require("../model/userSchema");

dotenv.config();

const createAdmin = async () => {
  try {
    await connectDB();

    const adminEmail = process.env.ADMIN_EMAIL;
    const existingAdmin = await User.findOne({ role: "ADMIN" });

    if (existingAdmin) {
      console.log("Admin already exists:", existingAdmin.email);
      process.exit(0);
    }

    const admin = await User.create({
      name: process.env.ADMIN_NAME,
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD,
      age: Number(process.env.ADMIN_AGE),
      role: "ADMIN",
    });

    console.log("Admin created successfully:", admin.email);
    process.exit(0);
  } catch (error) {
    console.error("Error creating admin:", error.message);
    process.exit(1);
  }
};

createAdmin();
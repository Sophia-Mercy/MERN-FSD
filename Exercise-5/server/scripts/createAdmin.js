require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../model/userSchema");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const existing = await User.findOne({ role: "ADMIN" });
    if (existing) {
      console.log(`ADMIN already exists: ${existing.email}`);
      process.exit(0);
    }

    const admin = await User.create({
      name: process.env.ADMIN_NAME,
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      age: Number(process.env.ADMIN_AGE),
      role: "ADMIN",
    });

    console.log(`ADMIN created successfully: ${admin.email}`);
    process.exit(0);
  } catch (error) {
    console.error("Failed to create ADMIN:", error.message);
    process.exit(1);
  }
};

createAdmin();
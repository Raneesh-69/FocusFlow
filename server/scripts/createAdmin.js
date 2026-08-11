const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");
const User = require("../models/User");

// Load environment variables from server/.env
dotenv.config({ path: path.join(__dirname, "../.env") });

const createAdmin = async () => {
  try {
    const mongoUri =
      process.env.MONGO_URI || "mongodb://127.0.0.1:27017/focusflow";
    await mongoose.connect(mongoUri);
    console.log("[MongoDB] Connected for admin seed script.");

    const name = process.env.ADMIN_NAME || "System Administrator";
    const email = (process.env.ADMIN_EMAIL || "admin@focusflow.app")
      .toLowerCase()
      .trim();
    const password = process.env.ADMIN_PASSWORD || "AdminPass123!";

    let existingAdmin = await User.findOne({ email });

    if (!existingAdmin) {
      existingAdmin = await User.findOne({ role: "admin" }).sort({
        createdAt: 1,
      });
    }

    if (existingAdmin) {
      existingAdmin.name = name;
      existingAdmin.email = email;
      existingAdmin.password = password;
      existingAdmin.role = "admin";
      existingAdmin.status = "active";
      await existingAdmin.save();
      console.log(`[Admin Seed] Admin account updated: ${existingAdmin.email}`);
    } else {
      const newAdmin = await User.create({
        name,
        email,
        password,
        role: "admin",
        status: "active",
      });
      console.log(
        `[Admin Seed] Successfully created initial admin: ${newAdmin.email}`,
      );
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("[Admin Seed Error]", error.message);
    process.exit(1);
  }
};

createAdmin();

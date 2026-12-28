import "dotenv/config";
import bcrypt from "bcrypt";

import db, { initializeDatabase } from "../config/db.js";
import {
  userFindbyEmail,
  userInsertData,
} from "../models/userModel.js";

const createAdmin = async () => {
  try {
    const name = String(process.env.ADMIN_NAME || "").trim();
    const email = String(process.env.ADMIN_EMAIL || "")
      .trim()
      .toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "";

    if (!name || !email || !password) {
      throw new Error(
        "ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD are required."
      );
    }

    if (password.length < 12) {
      throw new Error("Admin password must contain at least 12 characters.");
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      throw new Error("Admin password must not exceed 72 UTF-8 bytes.");
    }

    await initializeDatabase();

    const existingUser = await userFindbyEmail(email);

    if (existingUser.length > 0) {
      throw new Error("An account with this email already exists.");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await userInsertData({
      name,
      email,
      password: hashedPassword,
    });

    console.log("Admin account created successfully.");
    console.log(`Admin email: ${email}`);
  } catch (error) {
    console.error("ADMIN SETUP FAILED:", error.message);
    process.exitCode = 1;
  } finally {
    await db.end();
  }
};

createAdmin();

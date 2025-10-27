import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

//  Register new user
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1️ Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // 2️ Hash the password (hide the real password)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3️ Create new user in MongoDB
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // 4️ Create a JWT token for the new user
    const token = jwt.sign(
      { id: newUser._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" } // token lasts 1 day
    );

    // 5️ Respond to frontend
    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
      },
      token,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

//  Login existing user
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1️ Check if user exists
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    // 2️ Compare entered password with stored hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    // 3️ Generate a new JWT token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // 4️ Respond with token and user data
    res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
      token,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const makeToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email });

router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }
  if (String(password).length < 6) {
    return res
      .status(400)
      .json({ message: "Password must be at least 6 characters" });
  }
  const cleanEmail = String(email).toLowerCase().trim();
  const exists = await User.findOne({ email: cleanEmail });
  if (exists)
    return res.status(409).json({ message: "Email already registered" });

  const hashed = await bcrypt.hash(String(password), 10);
  const user = await User.create({
    name: String(name),
    email: cleanEmail,
    password: hashed,
  });
  res.status(201).json({ token: makeToken(user._id), user: publicUser(user) });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }
  const user = await User.findOne({
    email: String(email).toLowerCase().trim(),
  });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const match = await bcrypt.compare(String(password), user.password);
  if (!match) return res.status(401).json({ message: "Invalid credentials" });

  res.json({ token: makeToken(user._id), user: publicUser(user) });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export default router;

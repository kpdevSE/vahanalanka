import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

function issueToken(user) {
  const payload = { id: user._id, username: user.username };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export async function register(req, res) {
  const { username, name, email, phone, city, address, password } = req.body;
  if (!username || !email || !password) {
    return res
      .status(400)
      .json({ message: "username, email and password are required" });
  }
  const exists = await User.findOne({ $or: [{ username }, { email }] });
  if (exists) return res.status(409).json({ message: "User already exists" });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    username,
    name,
    email,
    phone,
    city,
    address,
    passwordHash,
  });
  const token = issueToken(user);
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  res.status(201).json({
    id: user._id,
    username: user.username,
    email: user.email,
    name: user.name,
  });
}

export async function login(req, res) {
  const { usernameOrEmail, password } = req.body;
  if (!usernameOrEmail || !password)
    return res.status(400).json({ message: "Missing credentials" });
  const user = await User.findOne({
    $or: [
      { username: usernameOrEmail.toLowerCase() },
      { email: usernameOrEmail.toLowerCase() },
    ],
  });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });
  const token = issueToken(user);
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  res.json({
    id: user._id,
    username: user.username,
    email: user.email,
    name: user.name,
  });
}

export async function me(req, res) {
  const user = await User.findById(req.user.id).select(
    "_id username email name phone city address"
  );
  // Transform _id to id for consistency with frontend
  const userData = user.toObject();
  userData.id = userData._id;
  delete userData._id;
  res.json(userData);
}

export async function updateProfile(req, res) {
  const { name, phone, city, address } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { name, phone, city, address },
    { new: true }
  ).select("_id username email name phone city address");

  if (!user) return res.status(404).json({ message: "User not found" });

  // Transform _id to id for consistency with frontend
  const userData = user.toObject();
  userData.id = userData._id;
  delete userData._id;
  res.json(userData);
}

export async function logout(req, res) {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
}

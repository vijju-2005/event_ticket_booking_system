import jwt from "jsonwebtoken";
import { User } from "../models/User";
import { AppError } from "../utils/errors";

function tokenFor(userId: string, role: "USER" | "ADMIN") {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new AppError(500, "Authentication is not configured");
  return jwt.sign({ id: userId, role }, secret, { expiresIn: "7d" });
}

export async function register(input: { name: string; email: string; password: string }) {
  const existing = await User.findOne({ email: input.email.toLowerCase() });
  if (existing) throw new AppError(409, "Email is already registered");
  const user = await User.create({ ...input, role: "USER" });
  const token = tokenFor(user.id, "USER");
  return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
}

export async function login(email: string, password: string) {
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError(401, "Invalid email or password");
  }
  const token = tokenFor(user.id, user.role);
  return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
}

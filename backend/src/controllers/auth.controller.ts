import { Request, Response } from "express";
import { loginSchema, registerSchema } from "../validators/auth.validator";
import { login, register } from "../services/auth.service";

export async function registerUser(req: Request, res: Response) {
  const input = registerSchema.parse(req.body);
  const data = await register({ name: input.name, email: input.email, password: input.password });
  res.status(201).json({ success: true, message: "Registration successful", data });
}

export async function loginUser(req: Request, res: Response) {
  const input = loginSchema.parse(req.body);
  const data = await login(input.email, input.password);
  res.status(200).json({ success: true, message: "Login successful", data });
}

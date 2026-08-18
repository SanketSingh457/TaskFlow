import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import type { AuthenticatedRequest } from "../types/auth.js";
import { AppError } from "../utils/AppError.js";

function createToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  });
}

function publicUser(user: { _id: unknown; name: string; email: string }) {
  return { id: String(user._id), name: user.name, email: user.email };
}

export async function register(
  request: Request,
  response: Response
): Promise<void> {
  const { name, email, password } = request.body as {
    name: string;
    email: string;
    password: string;
  };

  if (await User.exists({ email })) {
    throw new AppError(409, "An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });
  response.status(201).json({
    success: true,
    data: { token: createToken(String(user._id)), user: publicUser(user) },
  });
}

export async function login(
  request: Request,
  response: Response
): Promise<void> {
  const { email, password } = request.body as {
    email: string;
    password: string;
  };
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError(401, "Email or password is incorrect");
  }

  response.json({
    success: true,
    data: { token: createToken(String(user._id)), user: publicUser(user) },
  });
}

export async function me(request: Request, response: Response): Promise<void> {
  const { userId } = request as AuthenticatedRequest;
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(404, "User account no longer exists");
  }
  response.json({ success: true, data: { user: publicUser(user) } });
}

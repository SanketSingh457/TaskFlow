import "dotenv/config";
import { z } from "zod";

const LOCAL_MONGODB_URI = "mongodb://127.0.0.1:27017/taskflow";
const LOCAL_JWT_SECRET = "taskflow-local-development-secret-change-me";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGODB_URI: z
    .string()
    .regex(
      /^mongodb(?:\+srv)?:\/\//,
      "MONGODB_URI must be a valid MongoDB connection string"
    )
    .default(LOCAL_MONGODB_URI),
  JWT_SECRET: z
    .string()
    .min(32, "JWT_SECRET must contain at least 32 characters")
    .default(LOCAL_JWT_SECRET),
  JWT_EXPIRES_IN: z.string().default("7d"),
  CORS_ORIGIN: z.string().min(1).default("*"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Invalid environment configuration: ${parsed.error.message}`);
}

// Production must fail closed rather than silently using development credentials.
if (parsed.data.NODE_ENV === "production") {
  const errors: string[] = [];

  if (
    !process.env.MONGODB_URI ||
    parsed.data.MONGODB_URI === LOCAL_MONGODB_URI
  ) {
    errors.push(
      "MONGODB_URI must be set to the MongoDB Atlas connection string"
    );
  }
  if (
    !process.env.JWT_SECRET ||
    parsed.data.JWT_SECRET === LOCAL_JWT_SECRET ||
    parsed.data.JWT_SECRET.length < 64
  ) {
    errors.push(
      "JWT_SECRET must be explicitly set to at least 64 random characters"
    );
  }

  if (errors.length) {
    throw new Error(`Unsafe production configuration: ${errors.join("; ")}`);
  }
}

export const env = parsed.data;

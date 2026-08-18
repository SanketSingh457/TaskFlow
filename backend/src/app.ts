import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";
import { databaseIsReady } from "./config/database.js";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { authRouter } from "./routes/authRoutes.js";
import { taskRouter } from "./routes/taskRoutes.js";

export const app = express();

app.disable("x-powered-by");
// Railway terminates TLS at one trusted reverse-proxy hop. This keeps per-client
// authentication rate limits accurate when X-Forwarded-For is present.
if (env.NODE_ENV === "production") app.set("trust proxy", 1);
app.use(helmet());
const allowedOrigins = env.CORS_ORIGIN.split(",").map((origin) =>
  origin.trim()
);
app.use(cors({ origin: env.CORS_ORIGIN === "*" ? true : allowedOrigins }));
app.use(express.json({ limit: "32kb" }));
if (env.NODE_ENV !== "test")
  app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));

app.use(
  "/api/auth",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
  }),
  authRouter
);
app.use("/api/tasks", taskRouter);

app.get("/api/health", (_request, response) => {
  response.json({
    success: true,
    data: { status: "ok", timestamp: new Date().toISOString() },
  });
});

// Railway uses readiness for zero-downtime promotion. Liveness remains public
// and lightweight, while readiness also proves the Atlas connection is usable.
app.get("/api/ready", (_request, response) => {
  const ready = databaseIsReady();
  response.status(ready ? 200 : 503).json({
    success: ready,
    data: {
      status: ready ? "ready" : "not-ready",
      database: ready ? "connected" : "disconnected",
    },
  });
});

app.use(notFound);
app.use(errorHandler);

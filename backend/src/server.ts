import { app } from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import { env } from "./config/env.js";

async function start(): Promise<void> {
  await connectDatabase();
  const server = app.listen(env.PORT, "0.0.0.0", () => {
    console.log(`TaskFlow API listening on http://0.0.0.0:${env.PORT}`);
  });

  let shuttingDown = false;

  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`${signal} received; shutting down`);

    const forceExitTimer = setTimeout(() => {
      console.error("Graceful shutdown timed out");
      process.exit(1);
    }, 10_000);
    forceExitTimer.unref();

    server.close(async () => {
      try {
        await disconnectDatabase();
        clearTimeout(forceExitTimer);
        process.exit(0);
      } catch (error) {
        console.error("Failed to disconnect MongoDB cleanly", error);
        process.exit(1);
      }
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

start().catch((error) => {
  console.error("Unable to start TaskFlow API", error);
  process.exit(1);
});

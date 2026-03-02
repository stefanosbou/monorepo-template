import { Hono } from "hono";
import { cors } from "hono/cors";
import { createBullMQ } from "./queues";

const app = new Hono();

app.use("*", cors());

app.get("/", (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>HumbleBrag Worker</title>
        <style>
          body { font-family: system-ui, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
          h1 { color: #2563EB; }
          .status { padding: 10px; border-radius: 4px; background: #DCFCE7; color: #166534; }
          .queue { margin: 20px 0; padding: 15px; border: 1px solid #E5E7EB; border-radius: 8px; }
        </style>
      </head>
      <body>
        <h1>HumbleBrag Worker</h1>
        <p class="status">Worker is running</p>
        <h2>Queues</h2>
        <div class="queue">default</div>
        <div class="queue">resume-analysis</div>
        <div class="queue">achievement-scoring</div>
        <div class="queue">export</div>
      </body>
    </html>
  `);
});

app.get("/health", (c) => {
  return c.json({ status: "ok", worker: "humblebrag" });
});

app.get("/queues", async (c) => {
  const redis = createBullMQ();

  const queues = [
    "default",
    "resume-analysis",
    "achievement-scoring",
    "export",
  ];
  const queueStatus: Record<string, unknown> = {};

  for (const queue of queues) {
    try {
      const counts = await redis.hgetall(`bull:${queue}:meta`);
      queueStatus[queue] = counts;
    } catch {
      queueStatus[queue] = { error: "Could not fetch" };
    }
  }

  return c.json(queueStatus);
});

const port = process.env.PORT || 3004;

console.log(`Worker workbench running on port ${port}`);

export default app;

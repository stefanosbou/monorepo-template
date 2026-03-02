import { logger } from "@humblebrag/logger";
import { Worker } from "bullmq";
import { processorRegistry } from "./processors/registry";
import { createRedis } from "./queues";

const queues = [
  "default",
  "resume-analysis",
  "achievement-scoring",
  "export",
] as const;

async function start() {
  logger.info("Starting worker...");

  const connection = createRedis();

  for (const queueName of queues) {
    const worker = new Worker(
      queueName,
      async (job) => {
        logger.info(`Processing job ${job.id} in queue ${queueName}`);

        const processor = processorRegistry.get(queueName);
        if (!processor) {
          logger.warn(`No processor found for queue: ${queueName}`);
          return;
        }

        try {
          const result = await processor(job.data as Record<string, unknown>);
          logger.info(`Job ${job.id} completed successfully`);
          return result;
        } catch (error) {
          logger.error(`Job ${job.id} failed:`, { error });
          throw error;
        }
      },
      {
        connection: connection as never,
        concurrency: 5,
      },
    );

    worker.on("completed", (job) => {
      logger.info(`Job ${job.id} completed`);
    });

    worker.on("failed", (job, err) => {
      logger.error(`Job ${job?.id} failed:`, { message: err.message });
    });

    worker.on("error", (err) => {
      logger.error("Worker error:", { error: err.message });
    });

    logger.info(`Worker started for queue: ${queueName}`);
  }

  logger.info("All workers started");
}

start().catch((err) => {
  logger.error("Failed to start workers:", { error: err.message });
  process.exit(1);
});

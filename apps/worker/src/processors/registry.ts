import { registerAchievementProcessor } from "./achievement";
import { registerExportProcessor } from "./export";
import { registerResumeProcessor } from "./resume";

export type QueueName =
  | "default"
  | "resume-analysis"
  | "achievement-scoring"
  | "export";

export type Processor = (data: Record<string, unknown>) => Promise<unknown>;

const processors: Map<QueueName, Processor> = new Map();

export const processorRegistry = {
  register(queue: QueueName, processor: Processor) {
    processors.set(queue, processor);
  },

  get(queue: QueueName): Processor | undefined {
    return processors.get(queue);
  },

  getAll(): Map<QueueName, Processor> {
    return processors;
  },
};

registerResumeProcessor();
registerAchievementProcessor();
registerExportProcessor();

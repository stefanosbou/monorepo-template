import type { Processor } from "./registry";
import { processorRegistry } from "./registry";

export function registerAchievementProcessor() {
  const processor: Processor = async (data) => {
    const { achievementId } = data as { achievementId: string };

    console.log(`Processing achievement ${achievementId}`);

    return { status: "scored", achievementId };
  };

  processorRegistry.register("achievement-scoring", processor);
}

import type { Processor } from "./registry";
import { processorRegistry } from "./registry";

export function registerExportProcessor() {
  const processor: Processor = async (data) => {
    const { exportId, format } = data as { exportId: string; format: string };

    console.log(`Processing export ${exportId}, format: ${format}`);

    return { status: "exported", exportId, format };
  };

  processorRegistry.register("export", processor);
}

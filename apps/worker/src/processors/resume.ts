import type { Processor } from "./registry";

export function registerResumeProcessor() {
  const processor: Processor = async (data) => {
    const { resumeId, action } = data as { resumeId: string; action: string };

    console.log(`Processing resume ${resumeId}, action: ${action}`);

    switch (action) {
      case "parse":
        return { status: "parsed", resumeId };
      case "score":
        return { status: "scored", resumeId };
      case "detect-issues":
        return { status: "issues-detected", resumeId };
      case "generate-suggestions":
        return { status: "suggestions-generated", resumeId };
      default:
        return { status: "unknown-action", resumeId };
    }
  };

  return processor;
}

import type { Agent, ToolsInput } from "@mastra/core/agent";
import type { Tool } from "@mastra/core/tools";
import { profileAgent } from "./agents/profile-agent";
import { weatherAgent } from "./agents/weather-agent";

// Agent configurations with descriptions
export const agentRegistry = {
  weatherAgent: {
    agent: weatherAgent,
    description: "Provides weather forecasts and related information",
  },
  profileAgent: {
    agent: profileAgent,
    description: "Manages user profiles and personal information",
  },
} as const;

// Helper to extract tool from an agent
export async function getToolNames(agent: Agent): Promise<string[]> {
  const tools = await agent.listTools();
  return Object.keys(tools);
}

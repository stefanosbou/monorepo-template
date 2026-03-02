import { Mastra } from "@mastra/core";
import { agentRegistry } from "./agent-registry";
import { profileAgent } from "./agents/profile-agent";
import { weatherAgent } from "./agents/weather-agent";
import { storage } from "./storage";

const agents = Object.fromEntries(
  Object.entries(agentRegistry).map(([name, entry]) => [name, entry.agent]),
) as Record<
  keyof typeof agentRegistry,
  (typeof agentRegistry)[keyof typeof agentRegistry]["agent"]
>;

export type AgentName = keyof typeof agentRegistry;

export const mastra = new Mastra({
  agents,
  storage: storage,
  // server: {
  //   // Use a non-default port to avoid conflicts with other Mastra servers running locally
  //   port: 4750,
  //   cors: {
  //     origin: "*",
  //     allowMethods: ["*"],
  //     allowHeaders: ["*"],
  //   },
  //   apiRoutes: [
  //     chatRoute({
  //       path: "/chat",
  //       agent: "weatherAgent",
  //     }),
  //   ],
  // },
});

export { handleChatStream, toAISdkStream } from "@mastra/ai-sdk";
export { toAISdkV5Messages } from "@mastra/ai-sdk/ui";
export { createUIMessageStreamResponse, smoothStream } from "ai";

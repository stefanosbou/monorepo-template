import {
  agentRegistry,
  getToolNames,
} from "@humblebrag/ai/mastra/agent-registry";
// Agent metadata interface
interface AgentMetadata {
  name: string;
  description: string;
  tools: string[];
}

interface ToolMetadata {
  name: string;
  description: string;
  agent: string;
}

interface MetadataResponse {
  agents: AgentMetadata[];
  tools: ToolMetadata[];
}

export async function GET() {
  try {
    const agents: AgentMetadata[] = [];
    const tools: ToolMetadata[] = [];

    for (const { agent, description } of Object.values(agentRegistry)) {
      const toolNames = await getToolNames(agent);

      agents.push({
        name: agent.name,
        description,
        tools: toolNames,
      });

      // Add tools with descriptions
      for (const toolName of toolNames) {
        tools.push({
          name: toolName,
          description: `${toolName} tool from ${agent.name} agent`,
          agent: agent.name,
        });
      }
    }

    const response: MetadataResponse = {
      agents,
      tools,
    };

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=3600", // Cache for 1 hour
      },
    });
  } catch (error) {
    console.error("Error generating metadata:", error);
    return new Response(
      JSON.stringify({ error: "Failed to generate metadata" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}

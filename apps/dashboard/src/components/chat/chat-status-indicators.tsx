"use client";

import { getToolMessage } from "@/lib/agent-utils";
import { Shimmer } from "@humblebrag/ui/components/ai-elements/shimmer";
import { Wrench } from "@humblebrag/ui/components/icons";

interface ChatStatusIndicatorsProps {
  currentToolCall: string | null;
  status?: string;
}

export function ChatStatusIndicators({
  currentToolCall,
  status,
}: ChatStatusIndicatorsProps) {
  const toolMessage = getToolMessage(currentToolCall);

  // Always prioritize tool message over agent status when a tool is running
  const displayMessage = toolMessage ?? "";

  // Get icon for current tool - always show icon when tool is running
  const toolIcon = currentToolCall ? <Wrench /> : null;

  return (
    <div className="h-8 flex items-center">
      <Shimmer duration={0.75}>{displayMessage}</Shimmer>

      {/* {((agentStatus && !getStatusMessage(agentStatus)) ||
        (status === "submitted" && !agentStatus && !currentToolCall)) && (
        <Loader />
      )} */}
    </div>
  );
}

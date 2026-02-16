"use client";

import { useChatInterface } from "@/hooks/use-chat-interface";
import type { Geo } from "@/utils/geo";
import { useChat, useChatActions } from "@ai-sdk-tools/store";
import { DefaultChatTransport } from "@humblebrag/ai/mastra";
// import { generateId } from "@humblebrag/ai/mastra/server";
import type { ChatInputMessage, UIChatMessage } from "@humblebrag/ai/types";
import {
  Conversation,
  ConversationContent,
} from "@humblebrag/ui/components/ai-elements/conversation";
import { cn } from "@humblebrag/ui/lib/utils";
import { useEffect, useMemo, useRef } from "react";
import { ChatInput } from "./chat-input-2";
import { ChatMessages } from "./chat-messages";
import { Portal } from "./portal";

const generateId = () => {
  return Math.random().toString(36).substring(2, 10);
};

export function ChatInterface({ geo }: Props) {
  const { chatId: routeChatId, isHome } = useChatInterface();
  const chatId = useMemo(() => routeChatId ?? generateId(), [routeChatId]);
  const prevChatIdRef = useRef<string | null>(routeChatId);
  const { reset } = useChatActions();

  // Reset chat state when navigating away from a chat (sidebar, browser back, etc.)
  useEffect(() => {
    const prevChatId = prevChatIdRef.current;
    const currentChatId = routeChatId;

    // If we had a chatId before and now we don't (navigated away), reset
    // Or if we're switching to a different chatId, reset
    if (prevChatId && prevChatId !== currentChatId) {
      reset();
      // clearSuggestions();
    }

    // Update the ref for next comparison
    prevChatIdRef.current = currentChatId;
  }, [routeChatId, reset]);

  // const authenticatedFetch = useMemo(
  //   () =>
  //     Object.assign(
  //       async (url: RequestInfo | URL, requestOptions?: RequestInit) => {
  //         const supabase = createClient();
  //         const {
  //           data: { session },
  //         } = await supabase.auth.getSession();

  //         return fetch(url, {
  //           ...requestOptions,
  //           headers: {
  //             ...requestOptions?.headers,
  //             Authorization: `Bearer ${session?.access_token}`,
  //             "Content-Type": "application/json",
  //           },
  //         });
  //       },
  //     ),
  //   [],
  // );

  const { messages, status } = useChat<UIChatMessage>({
    id: chatId,
    transport: new DefaultChatTransport({
      api: `${process.env.NEXT_PUBLIC_API_URL}/chat`,

      // fetch: authenticatedFetch,
      prepareSendMessagesRequest({ messages, id }) {
        const lastMessage = messages[
          messages.length - 1
        ] as unknown as ChatInputMessage;

        const agentChoice = lastMessage.metadata?.agentChoice;
        const toolChoice = lastMessage.metadata?.toolChoice;

        return {
          body: {
            id,
            country: geo?.country,
            city: geo?.city,
            message: lastMessage,
            messages: [lastMessage],
            agentChoice,
            toolChoice,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            // // Dashboard metrics filter state - source of truth for AI tool defaults
            // metricsFilter: { period, from, to, currency, revenueType },
          },
        };
      },
    }),
  });

  const hasMessages = messages.length > 0;

  return (
    <div
      className={cn(
        "relative flex size-full",
        isHome && "h-[calc(100vh-764px)] chat-interface-container-scrollable",
        !isHome && "h-[calc(100vh-88px)] overflow-hidden",
      )}
    >
      <h1>Chat Interface</h1>
      {/* Canvas slides in from right when artifacts are present */}
      {/* <div
        className={cn(
          "fixed right-0 top-0 bottom-0 z-20",
          showCanvas ? "translate-x-0" : "translate-x-full",
          hasMessages && "transition-transform duration-300 ease-in-out",
          "md:z-20 z-40",
        )}
      >
        <Canvas />
      </div> */}

      {/* Main chat area - container that slides left when canvas opens */}
      <div
        className={cn(
          "relative flex-1",
          // hasMessages && "transition-all duration-300 ease-in-out",
          // showCanvas && "mr-0 md:mr-[600px]",
          // !hasMessages && "flex items-center justify-center",
        )}
      >
        {hasMessages && (
          <>
            {/* Conversation view - messages with absolute positioning for proper height */}
            <div className="absolute inset-0 flex flex-col">
              <div
                className={cn(
                  "sticky top-0 left-0 z-10 shrink-0",
                  hasMessages && "transition-all duration-300 ease-in-out",
                  // showCanvas ? "right-0 md:right-[600px]" : "right-0",
                )}
              >
                <div className="bg-background/80 dark:bg-background/50 backdrop-blur-sm pt-6">
                  {/* <ChatHeader /> */}
                </div>
              </div>
              <Conversation className="h-full">
                <ConversationContent className="pt-14">
                  {/* <div className="max-w-2xl mx-auto w-full"> */}
                  <ChatMessages
                    messages={messages}
                    isStreaming={
                      status === "streaming" || status === "submitted"
                    }
                  />
                  {/* <ChatStatusIndicators
                      agentStatus={agentStatus}
                      currentToolCall={currentToolCall}
                      status={status}
                      artifactStage={artifactStage}
                      artifactType={artifactType}
                      currentSection={currentSection}
                      bankAccountRequired={bankAccountRequired}
                      hasTextContent={hasTextContent}
                      hasInsightData={hasInsightData}
                    /> */}
                  {/* </div> */}
                </ConversationContent>

                {/* <Portal>
                  <div
                    className={cn(
                      "fixed bottom-32 z-0 transition-all duration-300 ease-in-out",
                      "left-0 md:left-[70px] px-4 md:px-6",
                      // showCanvas ? "right-0 md:right-[603px]" : "right-0",
                    )}
                  >
                    <div className="mx-auto w-full max-w-full md:max-w-[770px]">
                      <SuggestedPrompts />
                    </div>
                  </div>
                </Portal> */}
              </Conversation>
            </div>
          </>
        )}

        <ChatInput />
        {/* <Portal>
          <ChatInput /> */}
        {/* <div
            className={cn(
              "fixed bottom-0 left-0",
              hasMessages && "transition-all duration-300 ease-in-out",
              // showCanvas ? "right-0 md:right-[600px]" : "right-0",
              isHome && "chat-input-wrapper-static",
            )}
          >
            <ChatInput />
          </div> */}
        {/* </Portal> */}
      </div>
    </div>
  );
}

type Props = {
  geo?: Geo;
};

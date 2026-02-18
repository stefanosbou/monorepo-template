"use client";

import { useChatInterface } from "@/hooks/use-chat-interface";
import type { Geo } from "@/utils/geo";
import { useChat, useChatActions } from "@ai-sdk-tools/store";
import { DefaultChatTransport } from "@humblebrag/ai/mastra";
import { generateId } from "@humblebrag/ai/mastra/react";
import type {
  ChatInputMessage,
  StorageThreadType,
  UIChatMessage,
} from "@humblebrag/ai/types";
import {
  Conversation,
  ConversationContent,
} from "@humblebrag/ui/components/ai-elements/conversation";
// import { cn } from "@humblebrag/ui/lib/utils";
import { useEffect, useMemo, useRef } from "react";
import { ChatInput } from "./chat-input";
import { ChatMessages } from "./chat-messages";
import { ThreadWelcome } from "./thread-welcome";
// import { Portal } from "./portal";

// const generateId = () => {
//   return Math.random().toString(36).substring(2, 10);
// };

export function ChatInterface({ geo, chats }: Props) {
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
  const hasChats = chats && chats.length > 0;

  return (
    <div className="w-full p-6 relative size-full h-screen">
      <div className="flex flex-col h-full">
        {hasMessages && (
          <Conversation className="h-full">
            <ConversationContent className="pt-14">
              <ChatMessages
                messages={messages}
                isStreaming={status === "streaming" || status === "submitted"}
              />
            </ConversationContent>
          </Conversation>
        )}

        {!hasChats && !hasMessages && <ThreadWelcome />}

        <ChatInput />
      </div>
    </div>
  );
}

type Props = {
  geo?: Geo;
  chats?: StorageThreadType[];
};

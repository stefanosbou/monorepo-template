"use client";

import { type RefObject, useMemo, useRef, useState } from "react";

import {
  ChatHeader,
  ChatHistory,
  ChatInput,
  type ChatInputMessage,
  ChatMessages,
  ChatStatusIndicators,
  EmptyState,
  SuggestedPrompts,
} from "@/components/chat";
import { useChatInterface } from "@/hooks/use-chat-interface";
import { useChatStatus } from "@/hooks/use-chat-status";
import { useChat, useDataPart } from "@ai-sdk-tools/store";
import { DefaultChatTransport } from "@humblebrag/ai/mastra";
import { generateId } from "@humblebrag/ai/mastra/react";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@humblebrag/ui/components/ai-elements/conversation";
import { cn } from "@humblebrag/ui/lib/utils";

export function ChatInterface() {
  const { chatId: routeChatId, isHome } = useChatInterface();
  const chatId = useMemo(() => routeChatId ?? generateId(), [routeChatId]);

  const [text, setText] = useState<string>("");
  const [useWebSearch, setUseWebSearch] = useState<boolean>(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { messages, sendMessage, status, stop } = useChat({
    id: chatId,
    transport: new DefaultChatTransport({
      api: `${process.env.NEXT_PUBLIC_API_URL}/chat`,
      prepareSendMessagesRequest({ messages, id }) {
        const lastMessage = messages[
          messages.length - 1
        ] as unknown as ChatInputMessage;

        const agentChoice = lastMessage.metadata?.agentChoice;
        const toolChoice = lastMessage.metadata?.toolChoice;

        return {
          body: {
            messages: [lastMessage],
            id,
            agentChoice,
            toolChoice,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
        };
      },
    }),
  });

  const { currentToolCall, hasTextContent } = useChatStatus(messages, status);

  const hasMessages = messages.length > 0;

  const [suggestions] = useDataPart<{ prompts: string[] }>("suggestions");
  const hasSuggestions = suggestions?.prompts && suggestions.prompts.length > 0;

  const handleSubmit = (message: ChatInputMessage) => {
    // If currently streaming or submitted, stop instead of submitting
    if (status === "streaming" || status === "submitted") {
      stop();
      return;
    }

    const hasText = Boolean(message.text);
    const hasAttachments = Boolean(message.files?.length);

    if (!(hasText || hasAttachments)) {
      return;
    }

    if (message.files?.length) {
      // toast.success("Files attached", {
      //   description: `${message.files.length} file(s) attached to message`,
      // });
      console.log(
        "Files attached:",
        message.files.map((file) => file).join(", "),
      );
    }

    sendMessage({
      text: message.text || "Sent with attachments",
      files: message.files,
      metadata: {
        agentChoice: message.metadata?.agentChoice,
        toolChoice: message.metadata?.toolChoice,
      },
    });
    setText("");
  };

  const chatInput = (
    <ChatInput
      text={text}
      setText={setText}
      textareaRef={textareaRef as RefObject<HTMLTextAreaElement | null>}
      useWebSearch={useWebSearch}
      setUseWebSearch={setUseWebSearch}
      onSubmit={handleSubmit}
      status={status}
      hasMessages={hasMessages}
    />
  );

  return (
    <div className="relative flex size-full overflow-hidden min-h-screen">
      {/* Main chat area - container that slides left when canvas opens */}
      <div
        className={cn(
          "relative flex-1 transition-all duration-300 ease-in-out",
          !hasMessages && "flex items-center justify-center",
        )}
      >
        {hasMessages ? (
          <>
            {/* Conversation view - messages with absolute positioning for proper height */}
            <div className="absolute inset-0 flex flex-col">
              <div
                className={cn(
                  "fixed left-0 right-0 z-50 shrink-0 transition-all duration-300 ease-in-out",
                )}
              >
                <div className="bg-background/80 dark:bg-background/50 backdrop-blur-sm p-2 pt-6">
                  <ChatHeader chatId={chatId} />
                </div>
              </div>
              <Conversation>
                <ConversationContent className="pb-48 pt-18">
                  <div className="max-w-2xl mx-auto w-full gap-4 flex flex-col">
                    <ChatMessages
                      messages={messages}
                      isStreaming={
                        status === "streaming" || status === "submitted"
                      }
                    />
                    <ChatStatusIndicators
                      currentToolCall={currentToolCall}
                      status={status}
                    />
                  </div>
                </ConversationContent>
                <ConversationScrollButton
                  className={cn(hasSuggestions ? "bottom-52" : "bottom-42")}
                />
              </Conversation>
            </div>

            {/* Fixed input at bottom - respects parent container boundaries */}
            <div
              className={cn(
                "fixed bottom-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out",
              )}
            >
              <div className="w-full pb-4 max-w-2xl mx-auto">
                <SuggestedPrompts delay={1} />
                {chatInput}
              </div>
            </div>
          </>
        ) : (
          <EmptyState>{chatInput}</EmptyState>
        )}
      </div>
    </div>
  );
}

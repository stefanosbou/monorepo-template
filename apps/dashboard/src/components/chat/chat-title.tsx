"use client";

import { useTRPC } from "@/trpc/client";
import { useDataPart } from "@ai-sdk-tools/store";
import { AnimatePresence, motion } from "@humblebrag/ui/components/motion";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

interface ChatTitleData {
  chatId: string;
  title: string;
}

type Props = {
  chatId: string;
};

export function ChatTitle({ chatId }: Props) {
  const [threadTitle, setThreadTitle] = useState<string | null>(null);
  // Use TRPC to fetch the chat title based on the chatId from the route
  const trpc = useTRPC();
  // useQuery instead of useSuspenseQuery so components outside a Suspense
  // boundary don't blank the page during hydration. Data is always
  // pre-fetched by the (sidebar) layout which awaits user.me.
  const thread = useQuery({
    ...trpc.chat.getThread.queryOptions({
      threadId: chatId,
      agentId: "profileAgent",
    }),
    refetchInterval: 5 * 1000,
    enabled: !threadTitle, // Only refetch if title is not yet available
  });

  useEffect(() => {
    if (thread.data?.title && !thread.data.title.startsWith("New Thread")) {
      setThreadTitle(thread.data.title);
    }
  }, [thread.data?.title]);

  return (
    <AnimatePresence mode="wait">
      {threadTitle && (
        <motion.div
          key={threadTitle}
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: "auto", opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="overflow-hidden"
        >
          <div className="text-xs font-semibold text-foreground whitespace-nowrap">
            {threadTitle}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

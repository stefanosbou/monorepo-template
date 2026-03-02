"use client";

import { ChatNavigation } from "./chat-navigation";
import { ChatTitle } from "./chat-title";

type Props = {
  chatId: string;
};
export function ChatHeader({ chatId }: Props) {
  return (
    <div className="flex items-center justify-center relative h-8">
      <ChatNavigation />
      <ChatTitle chatId={chatId} />
    </div>
  );
}

import { ChatInterface } from "@/components/chat/chat-interface";
import { Provider as ChatProvider } from "@ai-sdk-tools/store";
import { redirect } from "next/navigation";

type Props = {
  params: Promise<{ chatId?: string[] }>;
};

export default async function Page({ params }: Props) {
  const { chatId } = await params;

  // Extract the first chatId if it exists
  const currentChatId = chatId?.at(0);

  try {
    const initialMessages = currentChatId
      ? await loadChatHistory(currentChatId)
      : [];

    // Load chat history if we have a chatId
    return (
      <ChatProvider
        key={currentChatId || "home"}
        initialMessages={initialMessages}
      >
        <ChatInterface />
      </ChatProvider>
    );
  } catch {
    console.error("Failed to load chat history for chatId:", currentChatId);
    // If there's an error loading the chat history, redirect to home
    redirect("/");
  }
}

const loadChatHistory = async (chatId: string) => {
  const messages = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/chat/${chatId}`,
  ).then((res) => res.json());
  console.log("Loaded chat history for chatId:", chatId, messages);
  return messages;
};

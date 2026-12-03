const CHAT_URL = import.meta.env.VITE_CHAT_API_URL || "http://localhost:8788";

export async function askChatbot(history) {
  const response = await fetch(CHAT_URL + "/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: history }),
  });

  if (!response.ok) {
    throw new Error("Chat server error");
  }

  const data = await response.json();
  return data.reply;
}
import { createFileRoute } from "@tanstack/react-router";
import { handleProductChat } from "@/lib/product-chat.server";

export const Route = createFileRoute("/api/chat")({
  server: { handlers: { POST: ({ request }) => handleProductChat(request) } },
});

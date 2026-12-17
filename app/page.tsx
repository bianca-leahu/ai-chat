"use client"; // runs in the browser: we need hooks and events

import { useState } from "react";
import { useChat } from "@ai-sdk/react";

export default function Chat() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status } = useChat();

  const isBusy = status === "submitted" || status === "streaming";

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-bold">My first AI chat 🤖</h1>

      {/* The conversation */}
      {messages.map((message) => (
        <div
          key={message.id}
          className={
            message.role === "user"
              ? "self-end rounded-lg bg-blue-600 p-3 text-white"
              : "self-start rounded-lg bg-zinc-100 p-3 text-zinc-900"
          }
        >
          {/* A message is a list of parts. For now we only show the text ones. */}
          {message.parts.map((part, i) =>
            part.type === "text" ? (
              <span key={i} className="whitespace-pre-wrap">
                {part.text}
              </span>
            ) : null,
          )}
        </div>
      ))}

      {/* Feedback while we wait for the first token (Google can be slow 😅) */}
      {status === "submitted" && (
        <p className="text-sm text-zinc-500">Thinking...</p>
      )}

      {/* The input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!input.trim()) return; // don't send empty messages
          sendMessage({ text: input }); // POSTs the WHOLE conversation to /api/chat
          setInput("");
        }}
        className="flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask me something..."
          disabled={isBusy}
          className="flex-1 rounded border border-zinc-300 p-2"
        />
        <button
          type="submit"
          disabled={isBusy}
          className="rounded bg-blue-600 px-4 text-white disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </main>
  );
}

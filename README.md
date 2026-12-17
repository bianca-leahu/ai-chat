# AI Chat

A chat app that talks to a large language model (LLM) and streams the answer word by word, like ChatGPT.
It's my learning project for building AI features in a fullstack TypeScript app: a React UI, a server route that calls the model, and streaming between them.

## Tech stack

- **Framework:** [Next.js](https://nextjs.org) (App Router) + TypeScript
- **AI:** [Vercel AI SDK](https://ai-sdk.dev) (`streamText` on the server, `useChat` in React)
- **Model:** Google Gemini (`gemini-4-hydrogen`) via `@ai-sdk/google`
- **Styling:** [Tailwind CSS](https://tailwindcss.com)

## How it works

```
Browser (React, useChat)  ──POST /api/chat──▶  Next.js route handler (streamText)  ──▶  Gemini API
          ▲                                                  │
          └──────────── streamed tokens (text-delta) ◀───────┘
```

- **`app/page.tsx`**: the chat UI. `useChat` keeps the conversation and sends the **whole history** on every message, because the model has no memory between requests.
- **`app/api/chat/route.ts`**: runs only on the server, so the API key never reaches the browser. It adds a system prompt (`instructions`), calls the model with `streamText` and streams the tokens back as they are generated.
- The model's "thinking" is set to `low` (`providerOptions.google.thinkingConfig`) so the first words arrive faster.
- Errors are logged on the server (`onError`); the browser only gets a generic message.

## Run it locally

Requires Node.js 20 or newer and a free Gemini API key from [Google AI Studio](https://aistudio.google.com).

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env.local` file in the project root:
   ```
   GOOGLE_GENERATIVE_AI_API_KEY=your_key_here
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. Open http://localhost:3000 and start chatting.

> On Gemini's free tier the model is sometimes overloaded (HTTP 503). The AI SDK retries automatically, so an answer can take up to a minute.

## What I learned

- What tokens, the context window, system prompts and temperature mean in practice
- Streaming an LLM response from a server route to React
- Keeping API keys on the server, never in the client bundle
- Switching model providers with the AI SDK (Vercel AI Gateway → Google) by changing two lines
- Debugging LLM APIs: reading server logs, 503 errors, automatic retries and reasoning ("thinking") levels

## Next steps

- [ ] RAG: answers based on my own documents (embeddings + pgvector)
- [ ] Save conversations in Postgres
- [ ] Deploy online

import {
  streamText,
  convertToModelMessages,
  createUIMessageStreamResponse,
  toUIMessageStream,
  embedMany,
  cosineSimilarity,
  type UIMessage,
} from "ai";
import { google } from "@ai-sdk/google";

const notes = `Bianca's plant is called Rodica. It needs water every Monday.

Bianca's cat is called Miti. It sleeps all day and eats at 7.

Bianca works from home. Her meetings are in the morning.`;

// TODO: cut `notes` into paragraphs.
const chunks = notes.split("\n\n");

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  // The user's question = the text of the last message.
  const lastMessage = messages[messages.length - 1];
  const question = lastMessage.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("");

  // Numbers for the question (index 0) and for every sentence (from index 1).
  const { embeddings } = await embedMany({
    model: google.embedding("gemini-embedding-2"),
    values: [question, ...chunks],
  });

  // Score each sentence. i + 1, because index 0 is the question.
  const scores = chunks.map((text, i) => ({
    text,
    score: cosineSimilarity(embeddings[0], embeddings[i + 1]),
  }));
  scores.sort((a, b) => b.score - a.score);

  // Print every chunk with its score.
  console.log(scores);

  // The best 2 chunks go to Gemini, as one text.
  const info = scores
    .slice(0, 2)
    .map((item) => item.text)
    .join("\n\n");

  const result = streamText({
    model: google("gemini-4-hydrogen"),
    instructions: `You are a friendly assistant. Answer in max 3 sentences. Answer only from this information: ${info} If the answer is not there, say you don't know.`,
    messages: await convertToModelMessages(messages),
    onError: ({ error }) => console.error("LLM error:", error),
    providerOptions: {
      google: {
        thinkingConfig: { thinkingLevel: "low" },
      },
    },
    temperature: 0.2,
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}

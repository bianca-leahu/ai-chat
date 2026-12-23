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

const sentences = [
  "Bianca's plant is called Rodica.",
  "Bianca's cat sleeps all day.",
  "Bianca works from home.",
];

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
    values: [question, ...sentences],
  });

  // Score each sentence. i + 1, because index 0 is the question.
  const scores = sentences.map((text, i) => ({
    text,
    score: cosineSimilarity(embeddings[0], embeddings[i + 1]),
  }));
  scores.sort((a, b) => b.score - a.score);

  // The winner goes to Gemini.
  const info = scores[0].text;
  console.log("Found:", info);

  const result = streamText({
    model: google("gemini-4-hydrogen"),
    instructions: `You are a friendly assistant. Answer in max 3 sentences. Use this information: ${info}`,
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

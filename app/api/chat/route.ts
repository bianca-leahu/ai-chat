import {
  streamText,
  convertToModelMessages,
  createUIMessageStreamResponse,
  toUIMessageStream,
  type UIMessage,
} from 'ai';
import { google } from "@ai-sdk/google";

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: google('gemini-4-hydrogen'),
    instructions: 'You are a friendly assistant. Answer in max 3 sentences.',
    messages: await convertToModelMessages(messages),
    onError: ({ error }) => console.error('LLM error:', error),
    providerOptions: {
      google: {
        thinkingConfig: { thinkingLevel: 'low' },
      },
    },
    temperature: 0.2
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
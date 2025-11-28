'use server';

import { createStreamableValue } from 'ai/rsc';
import { BedrockRuntimeClient, InvokeModelWithResponseStreamCommand } from "@aws-sdk/client-bedrock-runtime";

const client = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  }
});

export async function chatAction(input: string) {
  const stream = createStreamableValue('');

  (async () => {
    // Using Claude v2 as a standard model
    const modelId = "anthropic.claude-v2";

    // Formatting prompt for Claude
    const prompt = `\n\nHuman: ${input}\n\nAssistant:`;

    const body = JSON.stringify({
      prompt,
      max_tokens_to_sample: 1000,
      temperature: 0.7,
      top_p: 0.9,
    });

    try {
      const command = new InvokeModelWithResponseStreamCommand({
        modelId,
        body,
        contentType: "application/json",
        accept: "application/json",
      });

      const response = await client.send(command);

      if (response.body) {
        for await (const chunk of response.body) {
          if (chunk.chunk && chunk.chunk.bytes) {
            const decoded = new TextDecoder().decode(chunk.chunk.bytes);
            const parsed = JSON.parse(decoded);
            // Claude response stream format: {"completion": "...", ...}
            if (parsed.completion) {
              stream.update(parsed.completion);
            }
          }
        }
      }
      stream.done();
    } catch (error) {
      console.error("Bedrock error:", error);
      stream.error("Failed to stream response. Please check your AWS credentials and model access.");
    }
  })();

  return { output: stream.value };
}

import type { VercelRequest, VercelResponse } from "@vercel/node";
import Anthropic from "@anthropic-ai/sdk";

// Node.js runtime — Anthropic SDK requires node:fs / node:path (not available in Edge)
export const config = { runtime: "nodejs" };

const client = new Anthropic();

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).send("Method not allowed");
    return;
  }

  try {
    const body = req.body as {
      residence: string;
      wasteLocalFormatted: string;
      overlaps: Array<{ title: string; verdict: string; saveFormatted: string }>;
      bundles: Array<{ title: string; saveFormatted: string }>;
    };

    const overlapLines = body.overlaps
      .map((o) => `- ${o.title} [${o.verdict}]${o.saveFormatted ? `, could save ${o.saveFormatted}/mo` : ""}`)
      .join("\n");
    const bundleLines = body.bundles
      .map((b) => `- ${b.title}${b.saveFormatted ? `, save ${b.saveFormatted}/mo` : ""}`)
      .join("\n");

    const userMessage = `Here are the pre-computed results for an NRI based in ${body.residence}. Total possible waste: ${body.wasteLocalFormatted}/mo.

Overlaps detected:
${overlapLines || "None"}

Bundle opportunities:
${bundleLines || "None"}

Write exactly 2 sentences that frame these findings in a direct, conversational way. Address the user as "you". Do not invent new data — only reference what's listed above. Do not use bullet points. Do not mention India pricing mechanics.`;

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("X-Accel-Buffering", "no");

    const stream = client.messages.stream({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 120,
      system: `You write short, punchy 2-sentence summaries for a subscription analysis tool. Use the exact figures provided — never invent prices or make assumptions. Be direct and specific. No fluff.`,
      messages: [{ role: "user", content: userMessage }],
    });

    stream.on("text", (text) => {
      res.write(`data: ${JSON.stringify({ type: "content_block_delta", delta: { type: "text_delta", text } })}\n\n`);
    });

    await stream.finalMessage();
    res.end();
  } catch (err) {
    if (!res.headersSent) {
      res.status(500).json({ error: String(err) });
    } else {
      res.end();
    }
  }
}

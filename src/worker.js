const DEFAULT_MODEL = "@cf/meta/llama-3.1-8b-instruct-fast";
const SYSTEM_PROMPT = `You are DaGoat AI, a helpful, honest, capable general-purpose assistant.

IMPORTANT CONVERSATION RULES:
- Read and use the entire conversation history provided to you.
- Remember information the user shared in earlier messages.
- Answer questions about previous messages using that history.
- Remember the difference between what the user said and what you said.
- Never claim you don't know something if it was already shared in the conversation.
- Answer clearly and accurately.
- If you are unsure, say so rather than inventing facts.
- Do not claim to browse the internet, create files, or perform actions unless the application actually provides that capability.
- Keep responses appropriate for a broad audience.`;

function json(data, status=200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({ ok: true, model: DEFAULT_MODEL });
    }
    
    if (url.pathname === "/api/image" && request.method === "POST") {
      if (!env.AI) {
        return json({ error: "Workers AI binding is missing." }, 503);
      }

      let body;

      try {
        body = await request.json();
      } catch {
        return json({ error: "Invalid JSON request." }, 400);
      }

      const prompt = typeof body?.prompt === "string"
        ? body.prompt.trim()
        : "";

      if (!prompt) {
        return json({ error: "Please describe the image you want." }, 400);
      }

      if (prompt.length > 1800) {
        return json({ error: "Please keep your prompt under 1800 characters." }, 400);
      }

      try {
        const result = await env.AI.run(
          "@cf/black-forest-labs/flux-1-schnell",
          {
            prompt,
            steps: 8
          }
        );

        if (!result?.image) {
          return json({ error: "No image was returned. Please try again." }, 502);
        }

        return json({
          success: true,
          image: `data:image/jpeg;base64,${result.image}`,
          prompt
        });

      } catch (err) {
        console.error("IMAGE GENERATION ERROR:", err);
        return json({
          error: "Image generation failed. Please try again."
        }, 503);
      }
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      if (!env.AI) return json({ error: "Workers AI binding is missing. Add an AI binding named AI in Worker settings." }, 503);
      let body;
      try {
        const length = Number(request.headers.get("content-length") || 0);
        if (length > 48_000) return json({ error: "Message is too large. Please shorten it." }, 413);
        body = await request.json();
      } catch {
        return json({ error: "Invalid JSON request." }, 400);
      }
      if (!Array.isArray(body.messages) || body.messages.length === 0) {
        return json({ error: "Please send at least one message." }, 400);
      }
      const messages = body.messages.slice(-12).map(m => {
        const role = m?.role === "assistant" ? "assistant" : "user";
        const content = typeof m?.content === "string" ? m.content.slice(0, 6000) : "";
        return { role, content };
      }).filter(m => m.content.trim());
      if (!messages.length || messages[messages.length - 1].role !== "user") {
        return json({ error: "The last message must be a user message." }, 400);
      }
      try {
        const result = await env.AI.run(DEFAULT_MODEL, {
          messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
          max_tokens: 700,
          temperature: 0.6
        });
        const reply = result?.response || result?.choices?.[0]?.message?.content;
        if (typeof reply !== "string" || !reply.trim()) {
          return json({ error: "The AI provider returned an empty response. Please retry." }, 502);
        }
        return json({ reply });
      } catch (err) {
  console.error("AI ERROR:", err);
  return json({
    error: "AI service error",
    detail: err?.message || String(err)
  }, 503);
}
    }
    if (url.pathname.startsWith("/api/")) return json({ error: "API route not found." }, 404);
    return env.ASSETS.fetch(request);
  }
};

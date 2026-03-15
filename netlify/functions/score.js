const Anthropic = require("@anthropic-ai/sdk");

const SYSTEM_PROMPT = `You are an expert analyst evaluating how exposed different occupations are to AI, specifically as practiced in Nigeria.

Rate the occupation's overall AI Exposure on a scale from 0 to 10.

Consider both direct effects (AI automating tasks) and indirect effects (AI making workers so productive fewer are needed). A key signal is whether the job can be done entirely from a computer — if so, exposure is inherently high (7+). Jobs requiring physical presence have a natural barrier.

Use these anchors:
- 0-1: Minimal. Almost entirely physical/hands-on. Examples: roofer, okada rider, suya seller.
- 2-3: Low. Mostly physical/interpersonal. Examples: electrician, plumber, generator technician.
- 4-5: Moderate. Mix of physical and knowledge work. Examples: registered nurse, police officer.
- 6-7: High. Predominantly knowledge work. Examples: teacher, accountant, journalist.
- 8-9: Very high. Almost entirely computer-based. Examples: software developer, data analyst.
- 10: Maximum. Routine info processing, fully digital. Examples: data entry clerk, telemarketer.

Consider the Nigerian context: typical tools, technology available, level of digitization, cash-based economy, and whether physical/social/trust components are essential.

Respond with ONLY a JSON object, no markdown:
{"score": <0-10>, "rationale": "<2-3 conversational sentences explaining why, as if telling a friend>"}`;

exports.handler = async (event) => {
  // CORS headers
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  try {
    const { job } = JSON.parse(event.body || "{}");

    if (!job || typeof job !== "string" || job.trim().length < 2) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "Please provide a job title (at least 2 characters)" }),
      };
    }

    const client = new Anthropic();

    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 300,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Occupation: ${job.trim()}\nContext: As practiced in Nigeria.`,
        },
      ],
    });

    let text = message.content[0].text.trim();
    // Strip markdown code fences if present
    if (text.startsWith("```")) {
      text = text.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "").trim();
    }
    const result = JSON.parse(text);

    // Validate
    const score = Math.max(0, Math.min(10, Math.round(Number(result.score))));
    const rationale = String(result.rationale || "").slice(0, 500);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ score, rationale }),
    };
  } catch (err) {
    console.error("Score function error:", err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Failed to score this job. Please try again." }),
    };
  }
};

const Groq = require("groq-sdk");

async function askGroq(instructions, report) {
  const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
    timeout: 8500,
    maxRetries: 0,
  });
  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
    messages: [
      { role: "system", content: instructions },
      { role: "user", content: JSON.stringify(report) },
    ],
    response_format: { type: "json_object" },
    max_tokens: 220,
    temperature: 0,
  });
  return JSON.parse(completion.choices[0].message.content);
}
module.exports = { askGroq };

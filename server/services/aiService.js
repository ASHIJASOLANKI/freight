
const { GoogleGenAI } = require("@google/genai");

console.log("Gemini environment check:", {
  keyExists: Boolean(process.env.GEMINI_API_KEY),
  model: process.env.GEMINI_MODEL || "NOT SET"
});


if (!process.env.GEMINI_API_KEY) {
  throw new Error(
    "GEMINI_API_KEY is missing. Check your server/.env file."
  );
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

async function generateAIReply(history, transportData = null) {
  const instructions = `
You are SmartSupport, an intelligent customer support assistant
for Freight, a goods transportation company.

RULES:
1. Answer using only verified transport data provided.
2. Never invent truck locations, payments, or delivery statuses.
3. Never claim a payment was received unless confirmed by the data.
4. If booking information is missing, ask for the booking ID.
5. Never reveal another customer's information.
6. Answer in clear, simple, professional language.
7. Use conversation history to understand follow-up questions.

VERIFIED TRANSPORT DATA:
${JSON.stringify(transportData, null, 2)}
`;

  const conversation = history
    .map((message) => {
      const role = message.sender === "bot" ? "model" : "user";
      return `${role}: ${message.text}`;
    })
    .join("\n");

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `${instructions}\n\nCONVERSATION HISTORY:\n${conversation}`
          }
        ]
      }
    ]
  });

  return response.text || "I'm sorry, I couldn't generate a response. Please try again.";
}

module.exports = { generateAIReply };

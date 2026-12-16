const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Wait function
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const classifyTicket = async (title, description) => {
  const prompt = `
    Analyze this customer support ticket.

    Title: ${title}
    Description: ${description}

    Return ONLY valid JSON in this format:
    {
      "category": "Technical",
      "priority": "High",
      "suggestedReply": "Your suggested response to the customer."
    }

    Category must be one of:
    Technical, Billing, Account, General, Other.

    Priority must be one of:
    Low, Medium, High.
  `;

  // Maximum 3 attempts
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      console.log(`Gemini AI Attempt: ${attempt}`);

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: prompt,
      });

      const responseText = response.text;

      if (!responseText) {
        throw new Error("Empty response from Gemini AI");
      }

      const cleanedText = responseText
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

      const result = JSON.parse(cleanedText);

      return {
        category: result.category,
        priority: result.priority,
        suggestedReply: result.suggestedReply,
      };

    } catch (error) {
      console.error(`Gemini AI Error (Attempt ${attempt}):`, error.message);

      if (attempt === 3) {
        throw new Error("AI classification failed after 3 attempts.");
      }

      // Retry after 2 seconds, then 4 seconds
      const delay = attempt * 2000;

      console.log(`Retrying Gemini AI in ${delay / 1000} seconds...`);

      await wait(delay);
    }
  }
};

module.exports = { classifyTicket };
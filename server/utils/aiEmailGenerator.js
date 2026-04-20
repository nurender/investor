const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

/**
 * Generates a personalized email pitch using Google Gemini.
 * Fallbacks to a smart template if no API key is provided.
 */
async function generatePitch({ targetName, targetType, context, newsHook, userStartupName, userVision }) {
  if (!process.env.GEMINI_API_KEY) {
    return generateTemplatePitch({ targetName, targetType, context, newsHook, userStartupName, userVision });
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      You are a professional startup founder writing a personalized outreach email.
      
      TARGET INFO:
      - Name: ${targetName}
      - Type: ${targetType} (e.g. Investor, Company)
      - Recent News/Hook: ${newsHook}
      
      SENDER INFO (Your Startup):
      - Name: ${userStartupName}
      - Vision/Product: ${userVision}
      
      INSTRUCTIONS:
      1. Start with a warm, personalized greeting.
      2. Use the "Recent News/Hook" naturally in the first 2 sentences.
      3. Explain briefly why ${userStartupName} is relevant to their interests.
      4. End with a clear, low-pressure Call to Action (CTA) for a 15-min chat.
      5. Keep it concise (under 150 words).
      6. Use a professional yet energetic tone.
      
      Generate only the email subject and body.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (err) {
    console.error("AI Generation Error:", err);
    return generateTemplatePitch({ targetName, targetType, context, newsHook, userStartupName, userVision });
  }
}

function generateTemplatePitch({ targetName, newsHook, userStartupName, userVision }) {
  const subject = `Question regarding ${userStartupName} / Connection`;
  const body = `Hi ${targetName},

I saw your recent news about "${newsHook}" and was really impressed by the progress. 

I'm the founder of ${userStartupName}, and we are building ${userVision}. Given your focus and recent activity, I thought there might be a strong synergy between what we're building and your current interests.

Would you be open to a brief 10-15 minute chat next week to share more about our vision?

Best regards,
[Your Name]
${userStartupName}`;

  return `Subject: ${subject}\n\n${body}`;
}

module.exports = { generatePitch };

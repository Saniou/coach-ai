import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Fallback chain: Gemini models get 503 "high demand" spikes; on an overload or
// rate limit we move to the next model instead of failing the user's request.
const MODELS = ["gemini-flash-lite-latest", "gemini-flash-latest", "gemini-3-flash-preview"];
const RETRYABLE = new Set([429, 500, 503]);

async function generate(request, generationConfig) {
  let lastError;
  for (let round = 0; round < 2; round++) {
    for (const model of MODELS) {
      try {
        return await genAI.getGenerativeModel({ model, generationConfig }).generateContent(request);
      } catch (error) {
        lastError = error;
        if (!RETRYABLE.has(error.status)) throw error;
        console.warn(`Gemini ${model} returned ${error.status}, trying next model`);
      }
    }
    await new Promise((r) => setTimeout(r, 1500)); // whole chain busy: brief pause, one more round
  }
  throw lastError;
}

export async function generateText(prompt) {
  const result = await generate(prompt);
  return result.response.text().trim();
}

// JSON mode; optional `schema` (Gemini responseSchema) makes the API enforce the shape.
export async function generateJSON(prompt, schema) {
  const result = await generate(prompt, {
    responseMimeType: "application/json",
    ...(schema && { responseSchema: schema }),
  });
  return JSON.parse(result.response.text());
}

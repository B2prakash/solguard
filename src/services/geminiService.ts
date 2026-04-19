import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(
  import.meta.env['VITE_GEMINI_API_KEY'] || ''
);

const MOCK: Record<string, string> = {
  'SAFE':
    'This address shows no major red flags. The portfolio appears legitimate with normal transaction patterns and healthy token distribution. Exercise standard caution as with any crypto interaction.',
  'CAUTION':
    'This address has some concerning patterns worth investigating. We detected unusual signals indicating elevated risk — including potential spam tokens or low liquidity. Research thoroughly before proceeding.',
  'DANGER':
    'Multiple red flags detected. The on-chain data shows patterns commonly associated with rug pulls, including suspicious token holdings and irregular transaction behavior. We strongly advise against investing.',
  'EXTREME DANGER':
    'Critical risk detected! This address matches known rug pull patterns with concentrated holdings, spam tokens, and no real liquidity. Do not invest or send any funds here under any circumstances.',
};

export async function getRiskExplanation(
  score: number,
  level: string,
  flags: string[],
  type: 'token' | 'wallet'
): Promise<string> {
  if (!import.meta.env['VITE_GEMINI_API_KEY']) {
    return MOCK[level] ?? MOCK['CAUTION']!;
  }
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt =
      type === 'token'
        ? `In 2-3 sentences explain this Solana token risk to a non-technical user. Risk score: ${score}/100. Level: ${level}. Red flags: ${flags.join(', ')}. Be direct. No markdown.`
        : `In 2-3 sentences explain if this Solana wallet is safe for OTC trading. Trust score: ${100 - score}/100. Issues: ${flags.join(', ')}. Give a clear recommendation. No markdown.`;
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch {
    return MOCK[level] ?? MOCK['CAUTION']!;
  }
}

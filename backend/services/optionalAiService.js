const { env, isAiConfigured } = require('../config/env');

/**
 * Optional external AI helper.
 * Strictly secondary to the deterministic parser: never required for startup,
 * never calculates prices/totals, and fails gracefully when unconfigured.
 */
function resolveProvider() {
  if (env.aiProvider) return env.aiProvider;
  if (env.aiApiKey.startsWith('gsk_')) return 'groq';
  if (env.aiApiKey.startsWith('AIza')) return 'gemini';
  return isAiConfigured() ? 'openai' : 'none';
}

function getAiStatus() {
  const provider = resolveProvider();
  return {
    configured: isAiConfigured(),
    provider,
    model: env.aiModel || null,
    activeMode: 'deterministic-local',
    message: isAiConfigured()
      ? `Optional AI provider (${provider}) is configured alongside the local deterministic parser.`
      : 'AI API key not configured. Using local deterministic parser.',
  };
}

async function enhanceParseWithOptionalAi(commandText, products) {
  if (!isAiConfigured()) {
    return {
      available: false,
      usedAi: false,
      code: 'AI_KEY_NOT_CONFIGURED',
      message: 'AI API key not configured',
    };
  }

  const productNames = products.map((p) => p.productName);
  const systemPrompt = [
    'Extract Indian retail store intent and items from the user utterance.',
    `Available inventory products: ${productNames.join(', ')}.`,
    'Return strict JSON only: {"intent":"RECORD_SALE"|"QUESTION"|"UNSUPPORTED","items":[{"productName":string,"quantity":number}]}',
  ].join(' ');

  const provider = resolveProvider();

  try {
    if (provider === 'gemini') {
      const model = env.aiModel || 'gemini-2.0-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(env.aiApiKey)}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(6000),
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\nUser utterance: ${commandText}` }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      });

      if (!response.ok) {
        return {
          available: true,
          usedAi: false,
          code: 'AI_REQUEST_FAILED',
          message: `Optional AI service returned status ${response.status}. Falling back to local parser.`,
        };
      }

      const data = await response.json();
      const rawContent = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const parsed = JSON.parse(rawContent);
      return { available: true, usedAi: true, provider, parsed };
    }

    // OpenAI-compatible chat completions API (supports Groq and OpenAI)
    const isGroq = provider === 'groq';
    const endpoint = isGroq
      ? 'https://api.groq.com/openai/v1/chat/completions'
      : 'https://api.openai.com/v1/chat/completions';
    const model = env.aiModel || (isGroq ? 'llama-3.1-8b-instant' : 'gpt-4o-mini');

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.aiApiKey}`,
      },
      signal: AbortSignal.timeout(6000),
      body: JSON.stringify({
        model,
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: commandText },
        ],
      }),
    });

    if (!response.ok) {
      return {
        available: true,
        usedAi: false,
        code: 'AI_REQUEST_FAILED',
        message: `Optional AI service returned status ${response.status}. Falling back to local parser.`,
      };
    }

    const data = await response.json();
    const rawContent = data?.choices?.[0]?.message?.content || '{}';
    const parsed = JSON.parse(rawContent);
    return { available: true, usedAi: true, provider, parsed };
  } catch (error) {
    return {
      available: true,
      usedAi: false,
      code: 'AI_UNAVAILABLE',
      message: `Optional AI service unavailable (${error.message}). Falling back to local parser.`,
    };
  }
}

module.exports = {
  getAiStatus,
  enhanceParseWithOptionalAi,
};

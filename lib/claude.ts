import { NutritionEstimate } from './types';

const MODEL = 'claude-haiku-4-5';
const API_URL = 'https://api.anthropic.com/v1/messages';

const SYSTEM_PROMPT = `You are a practical nutrition estimator inside a food-logging app. Given a short, free-text description of what someone ate or drank, estimate calories and macronutrients.

Rules:
- Break the description into distinct food items when more than one is mentioned.
- When a quantity or portion size isn't specified, assume a typical, common serving size for that food and say so in "assumptions".
- Estimates should be reasonable and practical, not falsely precise — round calories to the nearest 5-10 and grams to the nearest 1.
- "confidence" should be "low" when the description is vague or the food/portion is ambiguous, "high" when specific and well-known, "medium" otherwise.
- Totals must equal the sum of the items.`;

const NUTRITION_SCHEMA = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Short name of the food item' },
          quantity: { type: 'string', description: 'Assumed quantity/portion, e.g. "1 medium banana"' },
          calories: { type: 'integer' },
          proteinG: { type: 'integer' },
          carbsG: { type: 'integer' },
          fatG: { type: 'integer' },
        },
        required: ['name', 'quantity', 'calories', 'proteinG', 'carbsG', 'fatG'],
        additionalProperties: false,
      },
    },
    totalCalories: { type: 'integer' },
    totalProteinG: { type: 'integer' },
    totalCarbsG: { type: 'integer' },
    totalFatG: { type: 'integer' },
    confidence: { type: 'string', enum: ['low', 'medium', 'high'] },
    assumptions: { type: 'string', description: 'One brief sentence on assumed portions/ingredients, or empty string if none' },
  },
  required: ['items', 'totalCalories', 'totalProteinG', 'totalCarbsG', 'totalFatG', 'confidence', 'assumptions'],
  additionalProperties: false,
} as const;

export class ClaudeApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ClaudeApiError';
    this.status = status;
  }
}

export async function analyzeMeal(description: string, apiKey: string): Promise<NutritionEstimate> {
  if (!apiKey) {
    throw new ClaudeApiError('No API key set. Add your Anthropic API key in Settings.');
  }

  let response: Response;
  try {
    response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: description }],
        output_config: {
          format: {
            type: 'json_schema',
            schema: NUTRITION_SCHEMA,
          },
        },
      }),
    });
  } catch (err) {
    throw new ClaudeApiError('Could not reach the Anthropic API. Check your connection and try again.');
  }

  const body = await response.json();

  if (!response.ok) {
    const message = body?.error?.message ?? `Request failed with status ${response.status}`;
    throw new ClaudeApiError(message, response.status);
  }

  if (body.stop_reason === 'refusal') {
    throw new ClaudeApiError('The model declined to process this description. Try rephrasing it.');
  }

  const textBlock = (body.content ?? []).find((block: any) => block.type === 'text');
  if (!textBlock?.text) {
    throw new ClaudeApiError('The model did not return a result. Please try again.');
  }

  let parsed: NutritionEstimate;
  try {
    parsed = JSON.parse(textBlock.text);
  } catch {
    throw new ClaudeApiError('Could not parse the model response. Please try again.');
  }

  return parsed;
}

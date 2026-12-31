export function extractJson(text: string): string {
  // Strip markdown code fences if present
  const cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (!match) {
    throw new Error(`No JSON object found in model output. Raw text:\n${cleaned.slice(0, 500)}`);
  }
  return match[0];
}

export function parseJson<T>(text: string, nodeName: string): T {
  try {
    return JSON.parse(extractJson(text)) as T;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`[${nodeName}] ${message}`);
  }
}
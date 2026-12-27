/**
 * เรียก AI จากฝั่งเซิร์ฟเวอร์เท่านั้น คีย์จึงไม่หลุดไปที่เบราว์เซอร์
 *   GEMINI_API_KEY   — Gemini (ตั้ง GEMINI_MODEL เพื่อเปลี่ยนรุ่นได้)
 *   TYPHOON_API_KEY  — Typhoon ของ SCB 10X
 * คืน null เมื่อไม่ได้ตั้งคีย์หรือเรียกไม่สำเร็จ ผู้เรียกต้องมีทางสำรองเสมอ
 */
export async function askLlm(system: string, user: string): Promise<string | null> {
  const gemini = process.env.GEMINI_API_KEY;
  const typhoon = process.env.TYPHOON_API_KEY;
  try {
    if (gemini) return await callGemini(system, user, gemini);
    if (typhoon) return await callTyphoon(system, user, typhoon);
  } catch (e) {
    console.error('[llm] เรียก AI ไม่สำเร็จ ใช้การจับคู่ด้วยคำแทน:', e instanceof Error ? e.message : e);
  }
  return null;
}

async function callGemini(system: string, user: string, key: string) {
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 2048 },
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(9000),
  });
  if (!res.ok) throw new Error(`Gemini ตอบ ${res.status}`);
  const json = await res.json();
  return (json?.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? '').join('') || null;
}

async function callTyphoon(system: string, user: string, key: string) {
  const res = await fetch('https://api.opentyphoon.ai/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.TYPHOON_MODEL || 'typhoon-v2.1-12b-instruct',
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
      max_tokens: 800,
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(9000),
  });
  if (!res.ok) throw new Error(`Typhoon ตอบ ${res.status}`);
  const json = await res.json();
  return (json?.choices?.[0]?.message?.content as string) || null;
}

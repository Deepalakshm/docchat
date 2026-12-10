const env = process.env;
async function call(model: string, method: string, body: object): Promise<any> {
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:${method}`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY! },
      body: JSON.stringify(body),
    });
    if (r.ok) return r.json();
    if (![429, 500, 503].includes(r.status) || attempt === 4)
      throw new Error(`AI service error ${r.status}. Try again shortly.`);
    console.log(`AI returned ${r.status}, retry ${attempt}`);
    await new Promise((done) => setTimeout(done, attempt * 2000));
  }
}
export async function generate(model: string, system: string, parts: object[], json = false) {
  const d = await call(model, "generateContent", {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts }],
    generationConfig: { temperature: 0, ...(json && { responseMimeType: "application/json" }) },
  });
  const c = d.candidates?.[0];
  if (c?.finishReason !== "STOP") throw new Error("The AI could not read or answer this completely.");
  return (c.content?.parts ?? []).map((p: any) => p.text ?? "").join("") as string;
}
export async function embed(texts: string[]): Promise<number[][]> {
  const model = env.EMBED_MODEL!, out: number[][] = [];
  for (let i = 0; i < texts.length; i += 50) {
    const d = await call(model, "batchEmbedContents", {
      requests: texts.slice(i, i + 50).map((text) => ({ model: `models/${model}`, content: { parts: [{ text }] } })),
    });
    out.push(...d.embeddings.map((e: any) => e.values));
  }
  return out;
}

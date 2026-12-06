// Secure Vercel Serverless Function for VeriDeal AI
// Keeps OPENROUTER_API_KEY hidden on the server and runs the 3-Layer Verification Council.

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "OPENROUTER_API_KEY not configured on server",
      fallback: true
    });
  }

  try {
    const { mode = "contract", text = "", language = "English" } = req.body || {};
    if (!text || typeof text !== "string" || text.trim().length < 5) {
      return res.status(400).json({ error: "Please provide valid contract text or a question." });
    }

    const clippedText = text.trim().slice(0, 12000);
    // Auto-updating router: uses OPENROUTER_MODEL env var if set, otherwise OpenRouter's free/auto router
    const model = process.env.OPENROUTER_MODEL || "openrouter/free";

    const systemPrompt =
      mode === "quick"
        ? `You are VeriDeal AI's 3-Layer Verification Council. Analyze this 1-line deal problem. Return ONLY valid JSON with keys: risk (string), impact (string), fix (string), replyEmail (string). Write risk, impact, fix in clear ${language}. Write replyEmail in polite Business English.`
        : `You are VeriDeal AI's 3-Layer Verification Council (Extractor + Risk Benchmark Analyst + Citation Verifier). Analyze the contract below. Return ONLY valid JSON with keys: riskScore (number 0-100), exposure (string like "$45,000+"), paymentVal (string like "Net 30"), clauses (array of {id, severity: "high"|"medium", citation, benchmark, original, explanationEn, explanationTa, rewrite}). Write explanationTa in ${language} (or Tamil if Tamil is selected) and keep rewrite in formal Legal English.`;

    const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
        "HTTP-Referer": process.env.SITE_URL || "https://verideal-ai.vercel.app",
        "X-Title": "VeriDeal AI"
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: clippedText }
        ]
      })
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      return res.status(502).json({ error: "Upstream AI error", details: errText.slice(0, 300) });
    }

    const data = await upstream.json();
    const rawContent = data?.choices?.[0]?.message?.content || "{}";
    const cleaned = rawContent.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    return res.status(200).json({ ok: true, modelUsed: data?.model || model, result: parsed });
  } catch (err) {
    return res.status(500).json({ error: "Analysis failed", message: err.message });
  }
}

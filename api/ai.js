// Cria o site com a IA. A chave fica só aqui no servidor.
module.exports = async function (req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const senha = process.env.APP_PASSWORD;
  let enviada = "";
  try { enviada = decodeURIComponent(req.headers["x-app-password"] || ""); } catch (e) {}
  if (senha && enviada !== senha) return res.status(401).end();
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(500).send("Falta ANTHROPIC_API_KEY");

  const body = req.body || {};
  const turnos = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
  const fotos = Array.isArray(body.images) ? body.images.slice(0, 6) : [];
  if (!turnos.length || turnos.some(t => !t || typeof t.content !== "string" || (t.role !== "user" && t.role !== "assistant"))) {
    return res.status(400).end();
  }
  const msgs = turnos.map(t => ({ role: t.role, content: t.content }));
  if (fotos.length) {
    const u = msgs[msgs.length - 1];
    u.content = fotos
      .filter(f => typeof f === "string" && f.length < 1500000)
      .map(f => ({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: f } }))
      .concat([{ type: "text", text: u.content }]);
  }

  let up;
  try {
    up = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: process.env.CLAUDE_MODEL || "claude-sonnet-5-5", max_tokens: 12000, stream: true, messages: msgs })
    });
  } catch (e) { return res.status(502).end(); }
  if (!up.ok) return res.status(up.status === 429 ? 429 : 502).end();

  res.setHeader("content-type", "text/plain; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  const rd = up.body.getReader(), dec = new TextDecoder();
  let buf = "";
  try {
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const linhas = buf.split("\n");
      buf = linhas.pop();
      for (const l of linhas) {
        if (!l.startsWith("data:")) continue;
        try {
          const j = JSON.parse(l.slice(5));
          if (j.type === "content_block_delta" && j.delta && j.delta.type === "text_delta") res.write(j.delta.text);
          else if (j.type === "message_delta" && j.delta && j.delta.stop_reason === "max_tokens") res.write("\n[[CORTADO]]");
        } catch (e) {}
      }
    }
  } catch (e) {}
  res.end();
};

// Busca empresas no TomTom. A chave fica só aqui no servidor.
module.exports = async function (req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const senha = process.env.APP_PASSWORD;
  let enviada = "";
  try { enviada = decodeURIComponent(req.headers["x-app-password"] || ""); } catch (e) {}
  if (senha && enviada !== senha) return res.status(401).end();
  const key = process.env.TOMTOM_API_KEY;
  if (!key) return res.status(500).json({ error: "sem_chave" });
  const q = req.body && req.body.query;
  if (typeof q !== "string" || !q.trim() || q.length > 120) return res.status(400).end();
  try {
    const url = "https://api.tomtom.com/search/2/search/" + encodeURIComponent(q.trim()) + ".json?" +
      new URLSearchParams({ key, countrySet: "BR", limit: "100", language: "pt-BR", idxSet: "POI" });
    const r = await fetch(url);
    if (!r.ok) return res.status(502).json({ error: "tomtom" });
    const d = await r.json();
    res.status(200).json({
      features: (d.results || []).map(x => ({ id: x.id, properties: { type: x.type, poi: x.poi, address: x.address } }))
    });
  } catch (e) { res.status(502).json({ error: "tomtom" }); }
};

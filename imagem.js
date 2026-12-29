// Gera imagem na Cloudflare Workers AI (plano grátis, limite diário)
module.exports = async (req, res) => {
  const { CF_ACCOUNT_ID: conta, CF_API_TOKEN: token, APP_SENHA: senha } = process.env;
  if (req.method !== 'POST') return res.status(405).end();
  if (!conta || !token || !senha) return res.status(500).json({ erro: 'Falta configurar as 3 variáveis na Vercel' });
  if (req.body?.senha !== senha) return res.status(401).json({ erro: 'Senha incorreta' });
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${conta}/ai/run/@cf/black-forest-labs/flux-1-schnell`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: String(req.body.prompt).slice(0, 2000), steps: 4 })
  });
  const d = await r.json().catch(() => null);
  if (!d?.result?.image) return res.status(502).json({ erro: 'A IA não gerou (limite do dia ou chave errada)' });
  res.status(200).json({ imagem: d.result.image });
};

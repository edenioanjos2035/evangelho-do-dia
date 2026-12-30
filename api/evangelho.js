// Busca o evangelho de hoje na Canção Nova (roda no servidor da Vercel)
function extrair(html) {
  const t = html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/(p|div|h\d|li)>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
    .replace(/[ \t\u00a0]+/g, ' ');
  const m = [...t.matchAll(/Evangelho\s*\(\s*((?:Mt|Mc|Lc|Jo)[^)]*)\)/g)].pop();
  if (!m) return null;
  const resto = t.slice(m.index + m[0].length);
  const fim = resto.search(/Palavra da Salva/i);
  if (fim < 0) return null;
  const texto = resto.slice(0, fim)
    .replace(/\b\d{1,3}[a-c]?\s+(?=["“']?\p{L})/gu, '')
    .replace(/\s+/g, ' ').replace(/[\s—–-]+$/, '').trim();
  return { ref: m[1].trim(), texto };
}
module.exports = async (req, res) => {
  try {
    const r = await fetch('https://liturgia.cancaonova.com/pb/', { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const dados = r.ok && extrair(await r.text());
    if (!dados) throw new Error();
    res.setHeader('Cache-Control', 's-maxage=900');
    res.status(200).json(dados);
  } catch { res.status(502).json({ erro: 'Não consegui ler o site' }); }
};
module.exports.extrair = extrair;

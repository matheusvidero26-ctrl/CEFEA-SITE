// Vercel Serverless Function — /api/youtube
// Lê o canal PORTAL CEFEA sem chave de API:
//  - últimos vídeos pelo feed RSS público do YouTube
//  - se há live acontecendo agora (ou agendada) pela página /live do canal
// Resposta em cache por 2 minutos na CDN, então o site atualiza sozinho.

const CANAL = 'UChJIBHyT4nEAMNiDdTDIaAQ' // @portalcefea2077

const desescapar = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")

export default async function handler(req, res) {
  const cab = { 'user-agent': 'Mozilla/5.0 (CEFEA site)', 'accept-language': 'pt-BR,pt;q=0.9' }
  try {
    const [rss, paginaLive] = await Promise.all([
      fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CANAL}`, { headers: cab }).then((r) => r.text()),
      fetch(`https://www.youtube.com/channel/${CANAL}/live`, { headers: cab }).then((r) => r.text()).catch(() => ''),
    ])

    const videos = [...rss.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, 12).map(([, e]) => ({
      id: (e.match(/<yt:videoId>([^<]+)/) || [])[1],
      titulo: desescapar((e.match(/<title>([^<]+)/) || [])[1] || ''),
      publicado: (e.match(/<published>([^<]+)/) || [])[1],
    })).filter((v) => v.id)

    let live = null
    const canon = paginaLive.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})"/)
    if (canon) {
      const aoVivo = /"isLiveNow":true/.test(paginaLive) || /"isLive":true/.test(paginaLive)
      const agendada = /"isUpcoming":true/.test(paginaLive)
      if (aoVivo || agendada) {
        const titulo = (paginaLive.match(/<meta name="title" content="([^"]*)"/) || [])[1]
        const inicio = (paginaLive.match(/"scheduledStartTime":"(\d+)"/) || [])[1]
        live = {
          id: canon[1],
          titulo: titulo ? desescapar(titulo) : 'Transmissão ao vivo',
          estado: aoVivo ? 'ao_vivo' : 'agendada',
          inicio: inicio ? new Date(Number(inicio) * 1000).toISOString() : null,
        }
      }
    }

    res.setHeader('Cache-Control', 's-maxage=120, stale-while-revalidate=600')
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.status(200).json({ atualizado: new Date().toISOString(), live, videos })
  } catch (e) {
    res.setHeader('Cache-Control', 's-maxage=30')
    res.status(502).json({ erro: 'Não foi possível ler o YouTube agora.' })
  }
}

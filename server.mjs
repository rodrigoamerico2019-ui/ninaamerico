// Site Nina Américo — servidor sem framework (Node 24).
// Serve /public e a API da NAI (questionário → teia → conversa com limite grátis).
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync, existsSync, readdirSync, statSync, createReadStream } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';
import { montarTeia, promptDaNai, respostaSemIA, detectaRisco, MENSAGEM_RISCO } from './nai.mjs';

const RAIZ = fileURLToPath(new URL('.', import.meta.url));
const PUBLIC = join(RAIZ, 'public');
const PORT = process.env.PORT || 8120;
const cfg = () => JSON.parse(readFileSync(join(RAIZ, 'data', 'config.json'), 'utf8'));

const IA_ON = !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
const client = IA_ON ? new Anthropic() : null;
const MODELO = process.env.NAI_MODEL || 'claude-opus-5-5';

// Sessões em memória (a teia + quantas mensagens já usou). Limite também por IP/dia.
const sessoes = new Map();
const porIp = new Map();
setInterval(() => {
  const limite = Date.now() - 1000 * 60 * 60 * 24;
  for (const [k, s] of sessoes) if (s.criada < limite) sessoes.delete(k);
  porIp.clear();
}, 1000 * 60 * 60 * 24).unref();

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
  '.jpeg': 'image/jpeg', '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime' };

function json(res, status, obj) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(obj));
}
async function corpo(req) {
  let d = '';
  for await (const c of req) { d += c; if (d.length > 60_000) throw new Error('grande demais'); }
  return d ? JSON.parse(d) : {};
}
const ipDe = (req) => (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();

function configPublica() {
  const c = cfg();
  return { whatsapp: c.whatsapp, whatsapp_mensagem: c.whatsapp_mensagem, instagram: c.instagram, email: c.email,
    link_pagamento_nai: c.link_pagamento_nai, link_trilumen: c.link_trilumen, preco_nai: c.preco_nai,
    mensagens_gratis: c.mensagens_gratis, depoimentos_ilustrativos: c.depoimentos_ilustrativos, ia: IA_ON };
}

// Depoimentos em vídeo: itens de data/videos.json (ignora os exemplos) + arquivos soltos em public/videos/
function listarVideos() {
  const pasta = join(PUBLIC, 'videos');
  const VIDEO = /\.(mp4|webm|mov|m4v)$/i, IMG = ['.jpg', '.jpeg', '.png', '.webp'];
  let lista = [];
  try {
    const d = JSON.parse(readFileSync(join(RAIZ, 'data', 'videos.json'), 'utf8'));
    lista = (Array.isArray(d) ? d : d.videos || []).filter(v => v && !v._exemplo && (v.arquivo || v.youtube));
  } catch {}
  const arquivos = existsSync(pasta) ? readdirSync(pasta) : [];
  const usados = new Set(lista.map(v => String(v.arquivo || '').split('/').pop()));
  for (const f of arquivos.filter(f => VIDEO.test(f)).sort()) {
    if (usados.has(f)) continue;
    lista.push({ arquivo: '/videos/' + encodeURIComponent(f), nome: '', sobre: '' });
  }
  // capa automática: imagem com o mesmo nome do vídeo
  for (const v of lista) {
    if (v.capa || !v.arquivo) continue;
    const base = decodeURIComponent(String(v.arquivo).split('/').pop()).replace(/\.[^.]+$/, '');
    const img = IMG.map(e => base + e).find(n => arquivos.includes(n));
    if (img) v.capa = '/videos/' + encodeURIComponent(img);
  }
  return lista;
}

async function api(req, res, url) {
  if (url.pathname === '/api/config' && req.method === 'GET') return json(res, 200, configPublica());
  if (url.pathname === '/api/videos' && req.method === 'GET') return json(res, 200, listarVideos());

  // 1) Questionário respondido → monta a teia e abre a sessão
  if (url.pathname === '/api/nai/teia' && req.method === 'POST') {
    const b = await corpo(req);
    const teia = montarTeia(b.respostas || {});
    const id = randomUUID();
    sessoes.set(id, { teia, nome: String(b.nome || '').slice(0, 40), usadas: 0, criada: Date.now() });
    return json(res, 200, { sessao: id, teia, gratis: cfg().mensagens_gratis });
  }

  // 2) Conversa
  if (url.pathname === '/api/nai/chat' && req.method === 'POST') {
    const b = await corpo(req);
    const c = cfg();
    let s = sessoes.get(b.sessao);
    if (!s) { // servidor reiniciou: recria pela teia guardada no navegador
      if (!b.respostas) return json(res, 410, { error: 'sessao_expirada' });
      s = { teia: montarTeia(b.respostas), nome: String(b.nome || '').slice(0, 40), usadas: Number(b.usadas) || 0, criada: Date.now() };
      sessoes.set(b.sessao || randomUUID(), s);
    }
    const ip = ipDe(req);
    const usadasIp = porIp.get(ip) || 0;
    const historico = (Array.isArray(b.mensagens) ? b.mensagens : []).slice(-24)
      .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .map(m => ({ role: m.role, content: m.content.slice(0, 2000) }));
    const ultima = historico.at(-1);
    if (!ultima || ultima.role !== 'user') return json(res, 400, { error: 'mensagem_vazia' });

    // Segurança primeiro: risco nunca é bloqueado pelo limite e nunca vai para a venda.
    if (detectaRisco(ultima.content)) return json(res, 200, { resposta: MENSAGEM_RISCO, risco: true, restantes: c.mensagens_gratis - s.usadas });

    if (s.usadas >= c.mensagens_gratis || usadasIp >= c.mensagens_gratis * 3)
      return json(res, 200, { bloqueado: true, restantes: 0 });

    s.usadas++; porIp.set(ip, usadasIp + 1);
    const restantes = c.mensagens_gratis - s.usadas;
    const fase = restantes <= 0 ? 'ultima' : restantes <= 2 ? 'aproximando' : 'aberta';

    let resposta;
    if (client) {
      try {
        const r = await client.beta.messages.create({
          model: MODELO,
          max_tokens: 1200,
          output_config: { effort: 'low' },
          betas: ['server-side-fallback-2026-07-01'],
          fallbacks: 'default',
          system: promptDaNai({ teia: s.teia, nome: s.nome, fase, restantes, preco: c.preco_nai }),
          messages: historico,
        });
        if (r.stop_reason === 'refusal') resposta = 'Prefiro não seguir por esse caminho aqui. Se quiser, me conta de outro jeito o que está sentindo agora?';
        else resposta = r.content.filter(x => x.type === 'text').map(x => x.text).join('\n').trim();
      } catch (e) {
        console.error('[NAI] erro na IA:', e?.status || '', e?.message);
        resposta = respostaSemIA(s.teia, ultima.content, s.usadas);
      }
    } else {
      resposta = respostaSemIA(s.teia, ultima.content, s.usadas);
    }
    return json(res, 200, { resposta: resposta || respostaSemIA(s.teia, ultima.content, s.usadas), restantes, fase });
  }
  return json(res, 404, { error: 'nao_encontrado' });
}

async function estatico(req, res, url) {
  let p = decodeURIComponent(url.pathname);
  if (p.endsWith('/')) p += 'index.html';
  const arq = normalize(join(PUBLIC, p));
  if (!arq.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
  const alvo = existsSync(arq) ? arq : (extname(p) ? null : join(PUBLIC, 'index.html'));
  if (!alvo) { res.writeHead(404); return res.end('Não encontrado'); }
  const ext = extname(alvo).toLowerCase();
  if (statSync(alvo).isDirectory()) { res.writeHead(404); return res.end(); }
  if (MIME[ext]?.startsWith('video/')) return enviarVideo(req, res, alvo, MIME[ext]);
  res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream',
    'cache-control': ['.html', '.css', '.js', '.mjs', '.json'].includes(ext) ? 'no-cache' : 'public, max-age=604800' });
  res.end(await readFile(alvo));
}

// vídeo com suporte a Range (o Safari/iPhone só toca assim)
function enviarVideo(req, res, arq, tipo) {
  const tam = statSync(arq).size;
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  const base = { 'content-type': tipo, 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=604800' };
  if (!m) { res.writeHead(200, { ...base, 'content-length': tam }); return createReadStream(arq).pipe(res); }
  let ini = m[1] ? +m[1] : tam - +m[2], fim = m[1] && m[2] ? +m[2] : tam - 1;
  if (!m[1]) fim = tam - 1;
  if (ini >= tam || ini > fim) { res.writeHead(416, { 'content-range': `bytes */${tam}` }); return res.end(); }
  fim = Math.min(fim, tam - 1);
  res.writeHead(206, { ...base, 'content-range': `bytes ${ini}-${fim}/${tam}`, 'content-length': fim - ini + 1 });
  createReadStream(arq, { start: ini, end: fim }).pipe(res);
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  // força domínio principal sem www
  const host = req.headers.host || '';
  if (host.startsWith('www.ninaamerico.com.br')) { res.writeHead(301, { location: 'https://ninaamerico.com.br' + req.url }); return res.end(); }
  try {
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    return await estatico(req, res, url);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) json(res, 500, { error: 'erro_interno' });
  }
}).listen(PORT, () => console.log(`Nina Américo no ar: http://localhost:${PORT}  (IA ${IA_ON ? 'ligada, ' + MODELO : 'em modo demonstração'})`));

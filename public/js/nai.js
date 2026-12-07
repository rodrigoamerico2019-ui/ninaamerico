// NAI — experiência: questionário → teia emocional → conversa gratuita → acesso pleno / WhatsApp / TRILUMEN
const $ = (s, el = document) => el.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CFG = () => window.NINA_CONFIG || {};
const CHAVE = 'nai_v1';

const PERGUNTAS = [
  { id: 'dor', multi: 2, titulo: 'O que mais tem doído em você agora?', dica: 'Escolha até duas.', op: [
    ['relacionamentos', 'Meus relacionamentos'], ['ansiedade', 'Ansiedade, preocupação constante'], ['tristeza', 'Tristeza ou um vazio'],
    ['culpa', 'Culpa'], ['raiva', 'Raiva, irritação'], ['autoestima', 'Autoestima, me sentir menos'], ['familia', 'Conflitos na família'], ['perda', 'Uma perda ou luto'] ] },
  { id: 'reacao', titulo: 'Quando essa dor aparece, o que você costuma fazer?', op: [
    ['isolo', 'Me fecho e me isolo'], ['controlo', 'Tento controlar tudo'], ['agrado', 'Tento agradar todo mundo'], ['explodo', 'Explodo e depois me arrependo'],
    ['distraio', 'Me distraio: comida, celular, compras…'], ['culpo', 'Me culpo'] ] },
  { id: 'frase', titulo: 'Qual destas frases mais parece com você?', op: [
    ['perfeita', '“Se eu não fizer tudo certo, não vou ser amada(o).”'], ['vaoembora', '“No fim, as pessoas acabam indo embora.”'],
    ['estrago', '“Quando começa a dar certo, eu estrago.”'], ['controle', '“Só fico em paz quando tenho tudo sob controle.”'],
    ['peso', '“Carrego um peso que não é só meu.”'], ['falta', '“Sinto que falta algo e não sei o quê.”'] ] },
  { id: 'repeticao', titulo: 'Isso já aconteceu antes?', op: [
    ['primeira', 'É a primeira vez que sinto assim'], ['algumas', 'Já aconteceu algumas vezes'], ['sempre', 'É um padrão que vem de longe'] ] },
  { id: 'infancia', titulo: 'Quando você pensa na sua infância, o que vem primeiro?', op: [
    ['cobranca', 'Muita cobrança'], ['ausencia', 'A ausência de alguém importante'], ['conflito', 'Brigas, medo, instabilidade'],
    ['cuidei', 'Precisei cuidar dos outros cedo'], ['vazia', 'Foi tranquila, mas sinto um vazio'], ['naopensar', 'Prefiro não pensar nisso'] ] },
  { id: 'corpo', titulo: 'Onde o seu corpo sente essa dor?', op: [
    ['peito', 'Aperto no peito'], ['garganta', 'Nó na garganta'], ['estomago', 'Frio no estômago'], ['cansaco', 'Cansaço que não passa'],
    ['ombros', 'Peso nos ombros'], ['naopercebo', 'Não percebo no corpo'] ] },
  { id: 'intensidade', escala: true, titulo: 'De 0 a 10, quanto isso pesa hoje?' },
  { id: 'desejo', titulo: 'O que você mais deseja para você?', op: [
    ['paz', 'Ter paz por dentro'], ['amor', 'Aprender a me amar'], ['relacoes', 'Relações mais saudáveis'],
    ['entender', 'Entender por que me repito'], ['perdoar', 'Conseguir perdoar'], ['recomecar', 'Recomeçar'] ] },
  { id: 'relato', texto: true, titulo: 'Se quiser, conte em poucas palavras o que está acontecendo.', dica: 'Opcional. Escreva do seu jeito — isso ajuda a NAI a te entender.' },
];

let E = carregar() || { etapa: 'intro', passo: 0, nome: '', respostas: {}, sessao: null, teia: null, mensagens: [], usadas: 0, bloqueado: false };
function carregar() { try { return JSON.parse(localStorage.getItem(CHAVE)); } catch { return null; } }
function salvar() { localStorage.setItem(CHAVE, JSON.stringify(E)); }

const modal = $('#naiModal'), corpo = $('#naiCorpo'), contador = $('#naiContador');
$('#abrirNai').addEventListener('click', abrir);
$('#fecharNai').addEventListener('click', fechar);
modal.addEventListener('click', e => { if (e.target === modal) fechar(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) fechar(); });
if (location.hash === '#experimentar') abrir();

function abrir() { modal.hidden = false; document.body.style.overflow = 'hidden'; render(); }
function fechar() { modal.hidden = true; document.body.style.overflow = ''; }

function render() {
  contador.hidden = E.etapa !== 'chat';
  if (E.etapa === 'intro') return intro();
  if (E.etapa === 'quiz') return quiz();
  if (E.etapa === 'teia') return mostrarTeia();
  return chat();
}

/* ---------- 0. boas-vindas ---------- */
function intro() {
  corpo.innerHTML = `<div class="quiz">
    <p class="quiz-passo">Antes de começar</p>
    <h3>Oi, eu sou a NAI.</h3>
    <p class="dica" style="font-size:1rem;opacity:.85">Vou te fazer algumas perguntas rápidas para entender o que você está sentindo. Com as suas respostas, eu monto a sua <b>teia emocional</b> — e depois conversamos a partir dela.</p>
    <label style="display:grid;gap:.5rem;font-size:.85rem;opacity:.85">Como posso te chamar?
      <input type="text" id="nNome" maxlength="40" placeholder="Seu primeiro nome" value="${esc(E.nome)}"></label>
    <label class="consent"><input type="checkbox" id="nOk"> <span>Entendo que a NAI é uma ferramenta de autoconhecimento, não substitui terapia nem atendimento de emergência. Em crise, ligo 188 (CVV).</span></label>
    <div class="quiz-nav"><span></span><button class="btn btn-ouro" id="nIr" disabled>Começar</button></div>
  </div>`;
  const ok = $('#nOk'), ir = $('#nIr');
  ok.onchange = () => ir.disabled = !ok.checked;
  ir.onclick = () => { E.nome = $('#nNome').value.trim(); E.etapa = 'quiz'; E.passo = 0; salvar(); render(); };
}

/* ---------- 1. questionário ---------- */
function quiz() {
  const q = PERGUNTAS[E.passo], r = E.respostas;
  const pct = Math.round((E.passo / PERGUNTAS.length) * 100);
  let campo = '';
  if (q.op) campo = `<div class="opcoes">${q.op.map(([v, t]) => `<button class="opcao ${[].concat(r[q.id] || []).includes(v) ? 'sel' : ''}" data-v="${v}">${t}</button>`).join('')}</div>`;
  if (q.escala) campo = `<div class="escala"><output id="esOut">${r.intensidade ?? 5}</output><input type="range" min="0" max="10" value="${r.intensidade ?? 5}" id="esIn"><div class="rot"><span>leve</span><span>insuportável</span></div></div>`;
  if (q.texto) campo = `<textarea id="txIn" rows="4" maxlength="600" placeholder="Ex.: sempre que alguém se afasta eu acho que fiz algo errado…">${esc(r.relato || '')}</textarea>`;
  corpo.innerHTML = `<div class="quiz">
    <div class="quiz-barra"><i style="width:${pct}%"></i></div>
    <p class="quiz-passo">Pergunta ${E.passo + 1} de ${PERGUNTAS.length}</p>
    <h3>${q.titulo}</h3><p class="dica">${q.dica || '&nbsp;'}</p>
    ${campo}
    <div class="quiz-nav"><button class="voltar" id="qVolta">← Voltar</button><button class="btn btn-ouro" id="qIr">${E.passo === PERGUNTAS.length - 1 ? 'Montar minha teia' : 'Continuar'}</button></div>
  </div>`;
  const ir = $('#qIr');
  const valido = () => ir.disabled = !!q.op && ![].concat(r[q.id] || []).length;
  valido();
  corpo.querySelectorAll('.opcao').forEach(b => b.onclick = () => {
    const v = b.dataset.v;
    if (q.multi) {
      let a = [].concat(r[q.id] || []);
      a = a.includes(v) ? a.filter(x => x !== v) : [...a, v].slice(-q.multi);
      r[q.id] = a;
      corpo.querySelectorAll('.opcao').forEach(o => o.classList.toggle('sel', a.includes(o.dataset.v)));
      valido(); salvar();
    } else {
      r[q.id] = v; salvar();
      corpo.querySelectorAll('.opcao').forEach(o => o.classList.toggle('sel', o === b));
      valido(); setTimeout(avancar, 280);
    }
  });
  if (q.escala) { const i = $('#esIn'); r.intensidade ??= 5; i.oninput = () => { r.intensidade = +i.value; $('#esOut').textContent = i.value; salvar(); }; }
  if (q.texto) $('#txIn').oninput = e => { r.relato = e.target.value; salvar(); };
  ir.onclick = avancar;
  $('#qVolta').onclick = () => { if (E.passo === 0) E.etapa = 'intro'; else E.passo--; salvar(); render(); };
}
async function avancar() {
  if (E.passo < PERGUNTAS.length - 1) { E.passo++; salvar(); return render(); }
  corpo.innerHTML = `<div class="teia-tela"><span class="nai-orb" style="width:80px;height:80px;margin:4rem auto 1.5rem"></span><h3>Entrelaçando os seus fios…</h3><p>Estou ligando cada resposta às outras.</p></div>`;
  try {
    const r = await fetch('/api/nai/teia', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ nome: E.nome, respostas: E.respostas }) }).then(r => r.json());
    E.sessao = r.sessao; E.teia = r.teia; E.etapa = 'teia'; E.mensagens = []; E.usadas = 0; E.bloqueado = false; salvar();
    setTimeout(render, 1200);
  } catch { corpo.innerHTML = `<div class="teia-tela"><h3>Não consegui conectar agora.</h3><p>Tente de novo em instantes.</p><button class="btn btn-ouro" onclick="location.reload()">Tentar de novo</button></div>`; }
}

/* ---------- 2. a teia revelada ---------- */
function svgTeia(t) {
  const W = 520, H = 360, cx = W / 2, cy = H / 2;
  const pos = {};
  t.nos.forEach((n, i) => {
    if (i === 0) pos[n.id] = [cx, cy];
    else { const a = -Math.PI / 2 + (i - 1) * (2 * Math.PI / (t.nos.length - 1)) + .4; pos[n.id] = [cx + Math.cos(a) * 175, cy + Math.sin(a) * 120]; }
  });
  const aneis = [60, 110, 160].map(r => `<ellipse class="anel" cx="${cx}" cy="${cy}" rx="${r * 1.3}" ry="${r * .85}"/>`).join('');
  const raios = Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6; return `<line class="anel" x1="${cx}" y1="${cy}" x2="${cx + Math.cos(a) * 230}" y2="${cy + Math.sin(a) * 160}"/>`; }).join('');
  const fios = t.fios.map((f, i) => {
    const [x1, y1] = pos[f.de], [x2, y2] = pos[f.para];
    const mx = (x1 + x2) / 2 + (y2 - y1) * .18, my = (y1 + y2) / 2 - (x2 - x1) * .18;
    return `<path class="fio" pathLength="1" style="animation-delay:${.3 + i * .25}s" d="M${x1},${y1} Q${mx},${my} ${x2},${y2}"/>`;
  }).join('');
  const nos = t.nos.map((n, i) => {
    const [x, y] = pos[n.id], r = 10 + n.peso / 9;
    return `<g class="no" style="animation-delay:${i * .25}s"><circle cx="${x}" cy="${y}" r="${r}"/><text x="${x}" y="${y + r + 16}">${esc(n.nome)}</text></g>`;
  }).join('');
  return `<svg class="teia-svg" viewBox="0 0 ${W} ${H + 20}" role="img" aria-label="Sua teia emocional">
    <defs><radialGradient id="gno"><stop offset="0" stop-color="#FFF3DA"/><stop offset=".5" stop-color="#E8B57A"/><stop offset="1" stop-color="#8A4A22"/></radialGradient>
    <linearGradient id="gfio"><stop offset="0" stop-color="#F4D7A6"/><stop offset="1" stop-color="#B5562F"/></linearGradient>
    <filter id="brilho"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    ${aneis}${raios}${fios}${nos}</svg>`;
}
function mostrarTeia() {
  const t = E.teia;
  corpo.innerHTML = `<div class="teia-tela">
    <p class="quiz-passo">Sua teia emocional</p>
    <h3>${E.nome ? esc(E.nome) + ', ' : ''}este é o desenho do que você sente</h3>
    ${svgTeia(t)}
    <p>No centro está <b>${esc(t.nos[0].nome.toLowerCase())}</b>: ${esc(t.nos[0].frase)}. Veja como os fios se ligam:</p>
    <ul class="fios-lista">${t.fios.slice(0, 3).map(f => `<li>${esc(f.sentido.charAt(0).toUpperCase() + f.sentido.slice(1))}.</li>`).join('')}</ul>
    <button class="btn btn-ouro btn-grande" id="tChat">Conversar com a NAI sobre a minha teia</button>
    <button class="voltar" id="tRefaz" style="background:none;border:0;color:inherit;opacity:.55;margin-top:1rem;cursor:pointer;font:inherit;font-size:.85rem">Refazer o questionário</button>
  </div>`;
  $('#tChat').onclick = () => {
    E.etapa = 'chat';
    if (!E.mensagens.length) {
      const n = t.nos, f = t.fios[0];
      E.mensagens.push({ role: 'assistant', content: `${E.nome ? `Oi, ${E.nome}. ` : 'Oi. '}Olhei com cuidado a sua teia. O fio que mais puxa tudo é ${n[0].nome.toLowerCase()} — ${n[0].frase}.${f ? ` E percebi que, em você, ${f.sentido}.` : ''}\n\nQuero te ouvir: o que aconteceu recentemente que fez essa dor ficar mais forte?` });
    }
    salvar(); render();
  };
  $('#tRefaz').onclick = refazer;
}
function refazer() { localStorage.removeItem(CHAVE); E = { etapa: 'intro', passo: 0, nome: E.nome, respostas: {}, sessao: null, teia: null, mensagens: [], usadas: 0, bloqueado: false }; render(); }

/* ---------- 3. conversa ---------- */
function chat() {
  corpo.innerHTML = `<div class="chat"><div class="msgs" id="msgs"></div>
    <form class="chat-form" id="chatForm"><textarea id="chatIn" rows="1" maxlength="1500" placeholder="Escreva o que está sentindo…"></textarea><button aria-label="Enviar">➤</button></form></div>`;
  const msgs = $('#msgs');
  E.mensagens.forEach(m => bolha(m.content, m.role === 'user' ? 'eu' : 'ia', m.risco));
  atualizaContador();
  if (E.bloqueado) portao();
  const form = $('#chatForm'), inp = $('#chatIn');
  inp.addEventListener('input', () => { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight, 120) + 'px'; });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  form.onsubmit = async e => {
    e.preventDefault();
    const txt = inp.value.trim(); if (!txt) return;
    inp.value = ''; inp.style.height = 'auto';
    E.mensagens.push({ role: 'user', content: txt }); salvar(); bolha(txt, 'eu');
    const dig = bolha('<span class="digitando"><i></i><i></i><i></i></span>', 'ia', false, true);
    form.querySelector('button').disabled = true;
    try {
      const r = await fetch('/api/nai/chat', { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sessao: E.sessao, nome: E.nome, respostas: E.respostas, usadas: E.usadas, mensagens: E.mensagens.map(({ role, content }) => ({ role, content })) }) }).then(r => r.json());
      dig.remove();
      if (r.bloqueado) { E.mensagens.pop(); E.bloqueado = true; salvar(); return portao(); }
      E.mensagens.push({ role: 'assistant', content: r.resposta, risco: !!r.risco });
      if (!r.risco) E.usadas = (CFG().mensagens_gratis || 6) - r.restantes;
      if (r.restantes <= 0 && !r.risco) E.bloqueado = true;
      salvar();
      await digitar(r.resposta, r.risco);
      atualizaContador();
      if (E.bloqueado) setTimeout(portao, 700);
    } catch { dig.remove(); bolha('Perdi a conexão por um instante. Pode enviar de novo?', 'ia'); E.mensagens.pop(); salvar(); }
    finally { form.querySelector('button').disabled = E.bloqueado; }
  };
  if (E.bloqueado) { inp.disabled = true; form.querySelector('button').disabled = true; inp.placeholder = 'Conversa gratuita concluída'; }
  else inp.focus();
}
function bolha(html, quem, risco, cru) {
  const d = document.createElement('div');
  d.className = `msg ${quem}${risco ? ' risco' : ''}`;
  d.innerHTML = cru ? html : esc(html);
  $('#msgs').appendChild(d); d.scrollIntoView({ behavior: 'smooth', block: 'end' });
  return d;
}
async function digitar(txt, risco) {
  const d = bolha('', 'ia', risco);
  const palavras = txt.split(/(\s+)/);
  for (let i = 0; i < palavras.length; i++) { d.textContent += palavras[i]; if (i % 6 === 0) { d.scrollIntoView({ block: 'end' }); await new Promise(r => setTimeout(r, 28)); } }
}
function atualizaContador() {
  const tot = CFG().mensagens_gratis || 6, rest = Math.max(0, tot - E.usadas);
  contador.textContent = E.bloqueado ? 'conversa gratuita concluída' : `${rest} ${rest === 1 ? 'mensagem gratuita' : 'mensagens gratuitas'}`;
}
function portao() {
  const c = CFG(), msgs = $('#msgs');
  const resumo = E.teia ? `Fios da minha teia: ${E.teia.nos.map(n => n.nome).join(', ')}.` : '';
  const whats = (window.linkWhats || (() => '#'))(`Olá, Nina! Conversei com a NAI no seu site e gostaria de continuar com você. ${resumo}`);
  const box = document.createElement('div');
  box.className = 'portao';
  box.innerHTML = `<h4>Sua teia tem mais fios para desatar</h4>
    <p>A conversa gratuita chegou ao fim, mas o que você começou a enxergar aqui pode ir muito mais fundo. Escolha como quer continuar:</p>
    <div class="ops">
      <a class="btn btn-ouro" href="${esc(c.link_pagamento_nai || '#')}" target="_blank" rel="noopener">Acesso pleno à NAI — 100% liberada</a>
      ${c.preco_nai ? `<span class="preco">${esc(c.preco_nai)} · conversas ilimitadas a partir da sua teia</span>` : ''}
      <a class="btn btn-whats" href="${esc(whats)}" target="_blank" rel="noopener">Conversar com a Nina no WhatsApp</a>
      <a class="btn btn-vidro" href="${esc(c.link_trilumen || 'https://trilumen.com.br')}" target="_blank" rel="noopener">Conhecer o sistema TRILUMEN</a>
    </div>
    <button style="margin-top:1rem;background:none;border:0;color:inherit;opacity:.5;cursor:pointer;font:inherit;font-size:.8rem" id="pRefaz">Refazer meu mapa</button>`;
  msgs.appendChild(box); box.scrollIntoView({ behavior: 'smooth', block: 'end' });
  $('#pRefaz', box).onclick = refazer;
  const inp = $('#chatIn'); if (inp) { inp.disabled = true; inp.placeholder = 'Conversa gratuita concluída'; }
  atualizaContador();
}
window.addEventListener('nina:config', () => { if (!modal.hidden && E.etapa === 'chat') atualizaContador(); });

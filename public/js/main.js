import * as THREE from 'three';

const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const CONFIG = window.NINA_CONFIG = { whatsapp: '', whatsapp_mensagem: '' };

/* ---------- configuração (WhatsApp, links) ---------- */
const linkWhats = (msg) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg || CONFIG.whatsapp_mensagem || '')}`;
window.linkWhats = linkWhats;
fetch('/api/config').then(r => r.json()).then(c => {
  Object.assign(CONFIG, c);
  document.querySelectorAll('[data-whats]').forEach(a => { a.href = linkWhats(); a.target = '_blank'; a.rel = 'noopener'; });
  const n = String(c.whatsapp || '').replace(/^55/, '');
  if (n.length >= 10) document.getElementById('whatsNumero').textContent = `(${n.slice(0, 2)}) ${n.slice(2, -4)}-${n.slice(-4)}`;
  if (c.instagram) {
    const ig = document.getElementById('linkInsta'), user = (c.instagram.match(/instagram\.com\/([^/?#]+)/) || [])[1];
    ig.href = c.instagram; if (user) ig.textContent = 'Instagram @' + user;
  }
  if (c.email) { const e = document.getElementById('linkEmail'); e.href = 'mailto:' + c.email; e.textContent = c.email; }
  if (c.link_trilumen) document.getElementById('linkTrilumen').href = c.link_trilumen;
  if (c.depoimentos_ilustrativos) document.getElementById('seloIlustrativo').hidden = false;
  window.dispatchEvent(new Event('nina:config'));
}).catch(() => {});
document.getElementById('ano').textContent = new Date().getFullYear();

/* ---------- topo + menu ---------- */
const topo = document.getElementById('topo');
addEventListener('scroll', () => topo.classList.toggle('solido', scrollY > 40), { passive: true });
const hamb = document.getElementById('hamb'), menu = document.getElementById('menu');
hamb.addEventListener('click', () => { const a = menu.classList.toggle('aberto'); hamb.setAttribute('aria-expanded', a); });
menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('aberto'); hamb.setAttribute('aria-expanded', false); } });

/* ---------- revelar ao rolar ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('visivel'); io.unobserve(e.target); }
}), { threshold: .15 });
document.querySelectorAll('.revela').forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 90}ms`; io.observe(el); });

/* ---------- inclinação 3D nos cartões ---------- */
if (!reduz && matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('[data-tilt]').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateZ(0)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transition = 'transform .7s'; el.style.transform = ''; setTimeout(() => el.style.transition = '', 700); });
  });
}

/* ---------- formulário de contato → WhatsApp ---------- */
document.getElementById('formContato').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const msg = `Olá, Nina! Meu nome é ${f.get('nome')}.\nPrefiro atendimento: ${f.get('formato')}.` + (f.get('msg') ? `\n\n${f.get('msg')}` : '');
  open(linkWhats(msg), '_blank', 'noopener');
});

/* ---------- depoimentos (carrossel 3D) ---------- */
// Depoimentos reais, enviados por pacientes à Nina (Instagram e WhatsApp). Nomes omitidos por sigilo.
// Só pequenas correções de digitação; o restante é como a pessoa escreveu.
const DEPOIMENTOS = [
  { t: 'Oi Nina, tô passando pra te agradecer pela nossa conversa hoje. Nossa, saí daí até tonta, foi tão libertador te ouvir! Você conseguiu me trazer clareza para coisas antigas que eu nunca tinha entendido. Obrigado, que Deus te abençoe sempre.', n: 'Paciente', s: 'Mensagem enviada no Instagram' },
  { t: 'Nina querida! Já faz 4 anos que você já cuidava de mim e não sabia, kkkkk. Sempre amei te ouvir, ouvir suas verdades. E agora ter você como minha terapeuta e psicanalista é um sonho, só você me entende. Te agradeço por tudo de hoje e de sempre.', n: 'Paciente', s: 'Mensagem enviada no Instagram' },
  { t: 'Nina, vim trabalhar até mais animada hoje. Muito obrigada!', n: 'Paciente', s: 'Mensagem enviada no WhatsApp' },
  { t: 'Oi Nina, como você está? Eu estou muito melhor. Começamos bem, mas agora tenho entendido tanta coisa. Tudo que você me disse fez total sentido, estou tão feliz…', n: 'Paciente', s: 'Mensagem enviada no WhatsApp' },
  { t: 'Nina, está sendo muito bom falar com você. Estou até com medo de quando as sessões terminarem, kkkk. Acho que vou ter que manter, porque não me vejo mais sem!', n: 'Paciente', s: 'Mensagem enviada no WhatsApp' },
];
const palco = document.getElementById('palco'), pontos = document.getElementById('depPontos');
DEPOIMENTOS.forEach((d, i) => {
  const c = document.createElement('article');
  c.className = 'dep';
  c.innerHTML = `<p>${d.t}</p><footer><span class="ini">♥</span><span><b>${d.n}</b><small>${d.s}</small></span></footer>`;
  c.addEventListener('click', () => { if (!arrastou) irPara(i); });
  palco.appendChild(c);
  const p = document.createElement('i'); p.addEventListener('click', () => irPara(i)); pontos.appendChild(p);
});
let atual = 0, timer, arrastou = false;
// desenha o carrossel numa posição (pode ser fracionada durante o arraste)
function posicionar(pos) {
  const n = DEPOIMENTOS.length;
  [...palco.children].forEach((c, k) => {
    let d = k - pos; d = ((d % n) + n) % n; if (d > n / 2) d -= n;
    const a = Math.abs(d);
    c.style.transform = `translateX(${d * 62}%) translateZ(${-a * 220}px) rotateY(${-d * 28}deg)`;
    c.style.opacity = a > 2 ? 0 : 1 - a * .3;
    c.style.filter = a > .05 ? `blur(${a * 1.2}px)` : 'none';
    c.style.zIndex = Math.round(10 - a);
    c.style.pointerEvents = a > 1 ? 'none' : 'auto';
  });
}
function irPara(i) {
  const n = DEPOIMENTOS.length; atual = ((Math.round(i) % n) + n) % n;
  posicionar(atual);
  [...pontos.children].forEach((p, k) => p.classList.toggle('on', k === atual));
  clearInterval(timer); if (!reduz) timer = setInterval(() => irPara(atual + 1), 6500);
}
document.getElementById('depAnt').onclick = () => irPara(atual - 1);
document.getElementById('depProx').onclick = () => irPara(atual + 1);

// clicar e arrastar para o lado (mouse) ou deslizar (dedo): os cartões acompanham o movimento
let inicioX = null, base = 0;
palco.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  inicioX = e.clientX; base = atual; arrastou = false;
  clearInterval(timer);
  palco.classList.add('arrastando');
  palco.setPointerCapture(e.pointerId);
});
palco.addEventListener('pointermove', e => {
  if (inicioX === null) return;
  const dx = e.clientX - inicioX;
  if (Math.abs(dx) > 6) arrastou = true;
  posicionar(base - dx / (palco.clientWidth * .42));
});
const soltar = e => {
  if (inicioX === null) return;
  const dx = e.clientX - inicioX; inicioX = null;
  palco.classList.remove('arrastando');
  const passos = dx / (palco.clientWidth * .42);
  irPara(Math.abs(dx) > 40 ? base - (Math.abs(passos) < 1 ? Math.sign(passos) : Math.round(passos)) : base);
  setTimeout(() => arrastou = false, 0);
};
palco.addEventListener('pointerup', soltar);
palco.addEventListener('pointercancel', soltar);
palco.addEventListener('dragstart', e => e.preventDefault());
irPara(0);

/* ================= 3D ================= */
const OURO = new THREE.Color('#E8B57A'), OURO_CL = new THREE.Color('#F7DDB0');

function cena(canvas, montar) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, .1, 100);
  camera.position.z = 9;
  const mouse = { x: 0, y: 0 };
  addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, { passive: true });
  const tick = montar(scene, camera, mouse);
  const ajusta = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  new ResizeObserver(ajusta).observe(canvas); ajusta();
  let visivel = true;
  new IntersectionObserver(([e]) => visivel = e.isIntersecting).observe(canvas);
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    if (!visivel) return;
    tick(reduz ? 0 : clock.getElapsedTime(), camera.aspect);
    renderer.render(scene, camera);
  });
}

// textura redonda e luminosa para partículas
function texturaBrilho() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,240,215,1)'); gr.addColorStop(.25, 'rgba(244,205,150,.8)'); gr.addColorStop(1, 'rgba(217,166,107,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
const BRILHO = texturaBrilho();

// forma de folha (a folha do monograma)
function geometriaFolha() {
  const s = new THREE.Shape();
  s.moveTo(0, -1); s.bezierCurveTo(.75, -.55, .7, .55, 0, 1); s.bezierCurveTo(-.7, .55, -.75, -.55, 0, -1);
  const g = new THREE.ExtrudeGeometry(s, { depth: .04, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 3, curveSegments: 24 });
  g.center();
  return g;
}

/* ----- HERO: poeira dourada + folhas flutuando + fios de luz ----- */
const hero = document.getElementById('hero3d');
if (hero) cena(hero, (scene, camera, mouse) => {
  scene.add(new THREE.AmbientLight(0xffe6c9, .6));
  const l1 = new THREE.PointLight(0xffc98a, 60, 30); l1.position.set(4, 3, 6); scene.add(l1);
  const l2 = new THREE.PointLight(0xff7a5a, 25, 30); l2.position.set(-5, -3, 4); scene.add(l2);

  // poeira
  const N = innerWidth < 700 ? 500 : 1100;
  const pos = new Float32Array(N * 3), fase = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 22; pos[i * 3 + 1] = (Math.random() - .5) * 14; pos[i * 3 + 2] = (Math.random() - .5) * 10 - 2; fase[i] = Math.random() * 6.28; }
  const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const poeira = new THREE.Points(gp, new THREE.PointsMaterial({ size: .09, map: BRILHO, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: OURO_CL }));
  scene.add(poeira);

  // folhas douradas
  const geo = geometriaFolha();
  const mat = new THREE.MeshStandardMaterial({ color: 0xd9a66b, metalness: .85, roughness: .28, emissive: 0x3a1a05 });
  const folhas = [];
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(geo, mat);
    const s = .25 + Math.random() * .45; m.scale.set(s, s * 1.15, s);
    m.position.set((Math.random() - .5) * 16, (Math.random() - .5) * 9, -Math.random() * 5);
    m.userData = { v: .15 + Math.random() * .25, r: Math.random() * 6.28, rx: (Math.random() - .5) * .6, ry: (Math.random() - .5) * .8 };
    scene.add(m); folhas.push(m);
  }

  // fios de luz (curvas suaves, como a linha do monograma)
  const fios = new THREE.Group();
  for (let k = 0; k < 4; k++) {
    const pts = [];
    for (let i = 0; i <= 80; i++) { const t = i / 80; pts.push(new THREE.Vector3((t - .5) * 26, Math.sin(t * 6.28 + k) * (1.2 + k * .5) - 1.5 + k * .9, -3 - k)); }
    const linha = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: OURO, transparent: true, opacity: .14 + k * .03 }));
    fios.add(linha);
  }
  scene.add(fios);

  return (t) => {
    poeira.rotation.y = t * .015;
    const p = gp.attributes.position.array;
    for (let i = 0; i < N; i++) p[i * 3 + 1] += Math.sin(t * .6 + fase[i]) * .0018;
    gp.attributes.position.needsUpdate = true;
    folhas.forEach(f => {
      const u = f.userData;
      f.position.y += u.v * .006; if (f.position.y > 6) f.position.y = -6;
      f.rotation.x = Math.sin(t * .5 + u.r) * .6 + u.rx; f.rotation.y = t * u.ry + u.r; f.rotation.z = Math.cos(t * .3 + u.r) * .4;
    });
    fios.children.forEach((l, k) => { l.rotation.z = Math.sin(t * .2 + k) * .04; l.position.y = Math.sin(t * .4 + k) * .2; });
    camera.position.x += (mouse.x * 1.4 - camera.position.x) * .03;
    camera.position.y += (-mouse.y * .9 - camera.position.y) * .03;
    camera.lookAt(0, 0, 0);
  };
});

/* ----- NAI: a teia emocional em 3D (nós entrelaçados numa esfera) ----- */
const teia = document.getElementById('teia3d');
if (teia) cena(teia, (scene, camera, mouse) => {
  const grupo = new THREE.Group(); scene.add(grupo);
  const N = 90, R = 3.1, pts = [];
  for (let i = 0; i < N; i++) { // distribuição de Fibonacci na esfera
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
    const j = 1 + (Math.random() - .5) * .25;
    pts.push(new THREE.Vector3(Math.cos(th) * r * R * j, y * R * j, Math.sin(th) * r * R * j));
  }
  const gNos = new THREE.BufferGeometry().setFromPoints(pts);
  const nos = new THREE.Points(gNos, new THREE.PointsMaterial({ size: .26, map: BRILHO, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: OURO_CL }));
  grupo.add(nos);
  const seg = [];
  pts.forEach((a, i) => pts.forEach((b, k) => { if (k > i && a.distanceTo(b) < 1.35) seg.push(a, b); }));
  const linhas = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg), new THREE.LineBasicMaterial({ color: OURO, transparent: true, opacity: .22, blending: THREE.AdditiveBlending }));
  grupo.add(linhas);
  // núcleo que respira
  const nucleo = new THREE.Sprite(new THREE.SpriteMaterial({ map: BRILHO, color: 0xffd7a0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  nucleo.scale.set(3.2, 3.2, 1); grupo.add(nucleo);
  // pulsos de luz correndo pelos fios
  const P = 26, pulsos = [], gP = new THREE.BufferGeometry(), arr = new Float32Array(P * 3);
  gP.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  for (let i = 0; i < P; i++) pulsos.push({ s: Math.floor(Math.random() * seg.length / 2) * 2, t: Math.random() });
  grupo.add(new THREE.Points(gP, new THREE.PointsMaterial({ size: .32, map: BRILHO, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffffff })));

  return (t, aspect) => {
    grupo.position.x = aspect > 1.1 ? 3.4 : 0;
    grupo.position.y = aspect > 1.1 ? 0 : 1.6;
    grupo.rotation.y = t * .12 + mouse.x * .8;
    grupo.rotation.x = Math.sin(t * .2) * .15 + mouse.y * .5;
    const s = 1 + Math.sin(t * 1.4) * .08; nucleo.scale.set(3.2 * s, 3.2 * s, 1);
    pulsos.forEach((p, i) => {
      p.t += .012; if (p.t > 1) { p.t = 0; p.s = Math.floor(Math.random() * seg.length / 2) * 2; }
      const a = seg[p.s], b = seg[p.s + 1];
      arr[i * 3] = a.x + (b.x - a.x) * p.t; arr[i * 3 + 1] = a.y + (b.y - a.y) * p.t; arr[i * 3 + 2] = a.z + (b.z - a.z) * p.t;
    });
    gP.attributes.position.needsUpdate = true;
  };
});

/* ---------- abas: Escritos / Em vídeo ---------- */
const abas = { escritos: [document.getElementById('abaEscritos'), document.getElementById('painelEscritos')],
               videos: [document.getElementById('abaVideos'), document.getElementById('painelVideos')] };
function abrirAba(qual) {
  for (const [k, [aba, painel]] of Object.entries(abas)) {
    const on = k === qual;
    aba.classList.toggle('on', on); aba.setAttribute('aria-selected', on); painel.hidden = !on;
  }
  if (qual === 'videos') { clearInterval(timer); carregarVideos(); } else irPara(atual);
}
abas.escritos[0].onclick = () => abrirAba('escritos');
abas.videos[0].onclick = () => abrirAba('videos');

/* ---------- depoimentos em vídeo ---------- */
// Os vídeos vêm de /api/videos: arquivos em public/videos/ + a lista em data/videos.json (com nomes e links do YouTube)
const trilho = document.getElementById('videosTrilho');
const ytId = (u) => (String(u).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1];
let videosCarregados = false;
async function carregarVideos() {
  if (videosCarregados) return; videosCarregados = true;
  let lista = [];
  try { lista = await fetch('/api/videos').then(r => r.json()); } catch {}
  if (!lista.length) {
    trilho.classList.add('poucos');
    trilho.innerHTML = `<div class="vcard vazio"><div><img src="/img/monograma.png" alt=""><p>Em breve, histórias contadas por quem viveu o processo.</p><small>Depoimentos em vídeo, com autorização</small></div></div>`;
    return;
  }
  if (lista.length <= 3) trilho.classList.add('poucos');
  document.getElementById('dicaVideos').hidden = false;
  trilho.innerHTML = '';
  lista.forEach(v => {
    const yt = v.youtube && ytId(v.youtube);
    const capa = v.capa || (yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : '');
    const c = document.createElement('button');
    c.className = 'vcard'; c.type = 'button';
    c.setAttribute('aria-label', `Assistir depoimento${v.nome ? ' de ' + v.nome : ''}`);
    c.innerHTML = (capa ? `<img src="${capa}" alt="" loading="lazy"${yt && !v.capa ? ' class="yt"' : ''}>`
                        : `<video src="${v.arquivo}#t=0.5" preload="metadata" muted playsinline></video>`)
      + `<span class="play"></span><span class="info"><b></b><small></small></span>`;
    c.querySelector('b').textContent = v.nome || '';
    c.querySelector('small').textContent = v.sobre || '';
    c.addEventListener('click', () => { if (!trilhoArrastou) abrirVideo(v, yt); });
    trilho.appendChild(c);
  });
}
// arrastar o trilho de vídeos com o mouse
let tInicio = null, tScroll = 0, trilhoArrastou = false;
trilho.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || e.button !== 0) return; // no celular o próprio dedo já rola
  tInicio = e.clientX; tScroll = trilho.scrollLeft; trilhoArrastou = false;
});
addEventListener('pointermove', e => {
  if (tInicio === null) return;
  const dx = e.clientX - tInicio;
  if (Math.abs(dx) > 6) { trilhoArrastou = true; trilho.classList.add('arrastando'); }
  trilho.scrollLeft = tScroll - dx;
});
addEventListener('pointerup', () => {
  if (tInicio === null) return; tInicio = null;
  trilho.classList.remove('arrastando');
  setTimeout(() => trilhoArrastou = false, 0);
});
trilho.addEventListener('dragstart', e => e.preventDefault());

const vModal = document.getElementById('videoModal'), vCaixa = document.getElementById('videoCaixa');
function abrirVideo(v, yt) {
  vCaixa.querySelectorAll('video,iframe').forEach(x => x.remove());
  vCaixa.classList.toggle('horizontal', !!v.horizontal);
  const el = yt ? Object.assign(document.createElement('iframe'), {
      src: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&playsinline=1`,
      allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowFullscreen: true, title: v.nome || 'Depoimento' })
    : Object.assign(document.createElement('video'), { src: v.arquivo, controls: true, autoplay: true, playsInline: true });
  vCaixa.appendChild(el);
  vModal.hidden = false; document.body.style.overflow = 'hidden';
}
function fecharVideo() { vCaixa.querySelectorAll('video,iframe').forEach(x => x.remove()); vModal.hidden = true; document.body.style.overflow = ''; }
document.getElementById('fecharVideo').onclick = fecharVideo;
vModal.addEventListener('click', e => { if (e.target === vModal) fecharVideo(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !vModal.hidden) fecharVideo(); });

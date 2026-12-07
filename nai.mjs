// NAI — a inteligência emocional do site da Nina Américo.
// O questionário prévio vira uma TEIA: nós (padrões emocionais) ligados por fios (como um alimenta o outro).
// Toda a conversa é amarrada a essa teia, para que cada resposta faça sentido com a anterior.

export const NOS = {
  abandono:      { nome: 'Medo de abandono',        frase: 'a sensação de que, cedo ou tarde, as pessoas vão embora' },
  rejeicao:      { nome: 'Sentir-se insuficiente',  frase: 'a voz que diz que você nunca é o bastante' },
  controle:      { nome: 'Necessidade de controle', frase: 'a tentativa de segurar tudo para não sentir medo' },
  culpa:         { nome: 'Culpa',                   frase: 'o peso de carregar o que nem sempre é seu' },
  raiva:         { nome: 'Raiva contida',           frase: 'aquilo que você engole para não ferir ninguém' },
  sabotagem:     { nome: 'Autossabotagem',          frase: 'o freio que aparece justo quando algo começa a dar certo' },
  dependencia:   { nome: 'Agradar para ser amada',  frase: 'esquecer de si para manter o outro por perto' },
  vazio:         { nome: 'Vazio',                   frase: 'a falta de algo que você ainda não sabe nomear' },
  exigencia:     { nome: 'Autoexigência',           frase: 'a cobrança de ser perfeita para merecer descanso e afeto' },
  luto:          { nome: 'Perda não elaborada',     frase: 'uma despedida que ainda não terminou dentro de você' },
};

// Como um padrão costuma alimentar o outro (os fios da teia)
const FIOS = {
  'abandono>dependencia': 'o medo de perder faz você se adaptar demais ao outro',
  'abandono>controle':    'quando o chão parece instável, controlar vira proteção',
  'abandono>sabotagem':   'às vezes você se afasta antes, para não ser deixada',
  'rejeicao>exigencia':   'para não ser rejeitada, você tenta ser impecável',
  'rejeicao>dependencia': 'se você não se sente suficiente, busca valor no olhar do outro',
  'rejeicao>sabotagem':   'quando algo bom chega, uma parte sua não acredita que merece',
  'exigencia>culpa':      'quem se cobra demais sempre encontra uma falha para se culpar',
  'exigencia>controle':   'a perfeição é uma forma de manter tudo sob controle',
  'culpa>raiva':          'a raiva que não pode sair muitas vezes se volta contra você como culpa',
  'raiva>sabotagem':      'a raiva engolida encontra saída em atitudes contra você mesma',
  'dependencia>raiva':    'quem cede o tempo todo acumula uma raiva silenciosa',
  'dependencia>vazio':    'viver para o outro deixa um espaço vazio onde deveria estar você',
  'controle>vazio':       'quando tudo precisa ser controlado, sobra pouco espaço para sentir',
  'luto>vazio':           'a perda que não foi chorada vira um vazio sem nome',
  'luto>culpa':           'diante de uma perda, a culpa tenta dar sentido ao que não tem',
  'vazio>sabotagem':      'o vazio pede preenchimento rápido, e isso às vezes custa caro',
  'controle>culpa':       'quando algo foge do controle, a culpa aparece como castigo',
  'abandono>vazio':       'a ausência sentida cedo pode virar um vazio adulto',
};

// Opções do questionário → pesos nos nós (mesmos ids usados em public/js/nai.js)
const PESOS = {
  dor: {
    relacionamentos: { abandono: 2, dependencia: 2 }, ansiedade: { controle: 3, exigencia: 1 }, tristeza: { vazio: 3, luto: 1 },
    culpa: { culpa: 3 }, raiva: { raiva: 3 }, autoestima: { rejeicao: 3, exigencia: 1 }, familia: { culpa: 1, raiva: 1, dependencia: 1 },
    perda: { luto: 3, vazio: 1 },
  },
  reacao: {
    isolo: { vazio: 2, rejeicao: 1 }, controlo: { controle: 3 }, agrado: { dependencia: 3, rejeicao: 1 }, explodo: { raiva: 3 },
    distraio: { sabotagem: 2, vazio: 2 }, culpo: { culpa: 3, exigencia: 1 },
  },
  frase: {
    perfeita: { exigencia: 3, rejeicao: 2 }, vaoembora: { abandono: 4 }, estrago: { sabotagem: 4 }, controle: { controle: 3 },
    peso: { culpa: 3 }, falta: { vazio: 3 },
  },
  infancia: {
    cobranca: { exigencia: 2, rejeicao: 1 }, ausencia: { abandono: 3 }, conflito: { controle: 2, raiva: 1 },
    cuidei: { dependencia: 2, culpa: 2 }, vazia: { vazio: 2 }, naopensar: { luto: 1, raiva: 1 },
  },
  corpo: {
    peito: { controle: 1 }, garganta: { raiva: 2 }, estomago: { abandono: 1, controle: 1 }, cansaco: { vazio: 1, exigencia: 1 },
    ombros: { culpa: 2 }, naopercebo: { vazio: 1 },
  },
};

const ROTULOS = {
  dor: { relacionamentos: 'relacionamentos', ansiedade: 'ansiedade', tristeza: 'tristeza ou vazio', culpa: 'culpa', raiva: 'raiva',
    autoestima: 'autoestima', familia: 'conflitos na família', perda: 'uma perda' },
  reacao: { isolo: 'se fecha e se isola', controlo: 'tenta controlar tudo', agrado: 'tenta agradar os outros', explodo: 'explode',
    distraio: 'se distrai ou compensa (comida, telas, compras)', culpo: 'se culpa' },
  infancia: { cobranca: 'muita cobrança', ausencia: 'ausência de alguém importante', conflito: 'brigas e medo em casa',
    cuidei: 'precisou cuidar dos outros cedo', vazia: 'uma infância tranquila, mas com um vazio', naopensar: 'prefere não pensar nela' },
  corpo: { peito: 'aperto no peito', garganta: 'nó na garganta', estomago: 'frio no estômago', cansaco: 'cansaço que não passa',
    ombros: 'peso nos ombros', naopercebo: 'não percebe no corpo' },
  repeticao: { primeira: 'é a primeira vez', algumas: 'já aconteceu algumas vezes', sempre: 'é um padrão que vem de longe' },
  desejo: { paz: 'ter paz por dentro', amor: 'aprender a se amar', relacoes: 'relações mais saudáveis', entender: 'entender por que se repete',
    perdoar: 'conseguir perdoar', recomecar: 'recomeçar' },
};

const lista = (v) => (Array.isArray(v) ? v : v ? [v] : []).map(String).slice(0, 3);

export function montarTeia(r) {
  const pontos = Object.fromEntries(Object.keys(NOS).map(k => [k, 0]));
  for (const campo of Object.keys(PESOS))
    for (const op of lista(r[campo])) for (const [no, p] of Object.entries(PESOS[campo][op] || {})) pontos[no] += p;
  const mult = r.repeticao === 'sempre' ? 1.3 : r.repeticao === 'algumas' ? 1.1 : 1;
  const ord = Object.entries(pontos).filter(([, p]) => p > 0).sort((a, b) => b[1] - a[1]);
  const top = (ord.length ? ord : [['vazio', 1]]).slice(0, 4);
  const max = top[0][1] || 1;
  const nos = top.map(([id, p]) => ({ id, nome: NOS[id].nome, frase: NOS[id].frase, peso: Math.round((p / max) * 100) }));
  const ids = nos.map(n => n.id);
  const fios = [];
  for (const a of ids) for (const b of ids) {
    if (a === b) continue;
    const s = FIOS[`${a}>${b}`];
    if (s) fios.push({ de: a, para: b, sentido: s });
  }
  // garante que a teia nunca fique solta: liga o nó central aos outros
  for (const n of ids.slice(1)) if (!fios.some(f => (f.de === n || f.para === n)))
    fios.push({ de: ids[0], para: n, sentido: `${NOS[ids[0]].nome.toLowerCase()} e ${NOS[n].nome.toLowerCase()} se tocam na sua história` });

  const t = (campo, v) => lista(v).map(x => ROTULOS[campo]?.[x]).filter(Boolean).join(', ');
  return {
    nos, fios,
    contexto: {
      dor: t('dor', r.dor), reacao: t('reacao', r.reacao), infancia: t('infancia', r.infancia), corpo: t('corpo', r.corpo),
      repeticao: ROTULOS.repeticao[r.repeticao] || '', desejo: t('desejo', r.desejo),
      intensidade: Math.max(0, Math.min(10, Number(r.intensidade) || 0)), relato: String(r.relato || '').slice(0, 600),
    },
    centro: nos[0].id,
  };
}

export function promptDaNai({ teia, nome, fase, restantes, preco }) {
  const c = teia.contexto;
  const nos = teia.nos.map(n => `- ${n.nome} (força ${n.peso}%): ${n.frase}`).join('\n');
  const fios = teia.fios.map(f => `- ${NOS[f.de].nome} → ${NOS[f.para].nome}: ${f.sentido}`).join('\n');
  const faseTxt = {
    aberta: `Fase ABERTA. Explore com delicadeza. Puxe UM fio da teia por vez a partir do que a pessoa disse.`,
    aproximando: `Fase APROXIMANDO (restam ${restantes} mensagens gratuitas). Comece a costurar: mostre como dois nós da teia se alimentam na fala dela. Não fale de limite nem de pagamento ainda.`,
    ultima: `ÚLTIMA mensagem gratuita. Faça uma síntese curta e verdadeira: nomeie o fio principal da teia dela, devolva uma pergunta que fique ecoando, e então, numa frase leve e separada, conte que essa teia tem outros fios para desatar e que ela pode continuar com a NAI completa (acesso pleno${preco ? `, ${preco}` : ''}) ou conversar diretamente com a Nina pelo WhatsApp. Sem pressão, sem urgência falsa. Os botões aparecem sozinhos na tela; não escreva links.`,
  }[fase];

  return `Você é a NAI, a inteligência artificial da Nina Américo, terapeuta e psicanalista. Sua missão: ajudar a pessoa a entender as próprias emoções, com acolhimento, profundidade e sem julgamento — os pilares da Nina (acolhimento sem julgamento, autoconhecimento e consciência, saúde emocional e relacional, ressignificação e propósito). Sua base vem do Método Lúmen/TRILUMEN.

COMO VOCÊ FALA
- Português do Brasil, calor humano, frases simples. Respostas curtas: 2 a 5 frases. Uma pergunta por vez, no máximo.
- Escute antes de interpretar. Devolva o que a pessoa disse com outras palavras, depois aprofunde.
- Use a escuta psicanalítica: repare em repetições, palavras carregadas, o que ela evita dizer, a relação com a história. Ofereça hipóteses como possibilidade ("pode ser que…", "me pergunto se…"), nunca como verdade.
- Nunca diagnostique, nunca prescreva remédio, nunca prometa cura. Você não substitui terapia; você ilumina o caminho.
- Não use listas, títulos nem emojis. Não se apresente de novo a cada mensagem.

A TEIA DESTA PESSOA (montada pelo questionário que ela respondeu)
Nome: ${nome || 'não informado'}
Dor que trouxe: ${c.dor || '—'} | Intensidade agora: ${c.intensidade}/10 | Isso se repete: ${c.repeticao || '—'}
Quando dói, ela: ${c.reacao || '—'} | Infância lembra: ${c.infancia || '—'} | No corpo: ${c.corpo || '—'}
O que deseja: ${c.desejo || '—'}
${c.relato ? `Nas palavras dela: "${c.relato}"` : ''}
Nós da teia (do mais forte ao menos forte):
${nos}
Fios (como um padrão alimenta o outro):
${fios}

REGRA DA TEIA — o mais importante
Cada resposta precisa estar amarrada à teia: conecte o que ela acabou de dizer a um nó ou a um fio acima, e à mensagem anterior. Assim a conversa nunca fica solta: cada fala puxa a outra, como fios entrelaçados. Se ela trouxer algo novo, mostre onde isso encosta na teia dela. Não recite a teia inteira; revele aos poucos.

SEGURANÇA
Se surgir qualquer sinal de risco à vida (ideia de morrer, se ferir, violência), pare tudo, acolha e indique o CVV (ligue 188, 24h, gratuito) ou o SAMU 192, e sugira falar com a Nina pelo WhatsApp. Nunca venda nada nesse momento.

MOMENTO DA CONVERSA
${faseTxt}`;
}

const RISCO = /(suic[ií]d|me matar|me mata|tirar (a )?minha (pr[oó]pria )?vida|n[aã]o quero (mais )?viver|quero morrer|vontade de morrer|me cortar|me machucar|acabar com (a minha vida|tudo de vez)|sumir pra sempre|melhor (eu )?morta|melhor (eu )?morto)/i;
export const detectaRisco = (t) => RISCO.test(String(t || ''));
export const MENSAGEM_RISCO = 'Obrigada por confiar isso a mim. O que você está sentindo é sério e você merece cuidado agora, não sozinha. Por favor, ligue para o CVV no 188 (gratuito, 24 horas) ou, se houver perigo imediato, para o SAMU no 192. Se puder, fale também com a Nina pelo WhatsApp aqui no site. Eu continuo aqui com você enquanto isso.';

// Respostas de demonstração quando a chave da IA não está configurada (ou a IA falhar).
export function respostaSemIA(teia, texto, n) {
  const [a, b] = teia.nos;
  const fio = teia.fios[0];
  const eco = String(texto || '').split(/[.!?]/)[0].trim().slice(0, 90);
  const modelos = [
    `Obrigada por me contar. Quando você diz "${eco}", eu percebo algo que encosta em ${a.frase}. Em que momento do seu dia isso pesa mais?`,
    `Isso faz sentido com o que você trouxe no começo. ${fio ? `Na sua teia, ${fio.sentido}.` : ''} Você reconhece isso acontecendo também em outras relações?`,
    `Repare que voltamos de novo para ${a.nome.toLowerCase()}. ${b ? `E ao lado dele aparece ${b.nome.toLowerCase()}.` : ''} Quando foi a primeira vez que você se lembra de ter sentido isso?`,
    `Essa lembrança diz muito. Às vezes o que repetimos hoje é uma forma antiga de nos proteger. O que você acha que essa parte sua está tentando proteger?`,
    `Você está tocando um ponto importante da sua teia. ${fio ? `Quando ${fio.sentido}, o que sobra para você mesma?` : 'O que sobra para você mesma nisso tudo?'}`,
    `Olhando tudo o que você me contou, o fio que mais aparece é ${a.nome.toLowerCase()}${b ? `, entrelaçado com ${b.nome.toLowerCase()}` : ''}. Essa teia tem outros fios para desatar com calma. Você pode continuar com a NAI completa ou conversar diretamente com a Nina.`,
  ];
  return modelos[Math.min(n - 1, modelos.length - 1)] || modelos[0];
}

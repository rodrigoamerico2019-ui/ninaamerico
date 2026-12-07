# Site Nina Américo — ninaamerico.com.br

Servidor Node 24 sem framework (`server.mjs`) + páginas em `public/` + NAI (`nai.mjs`).

## Rodar no PC
    npm install
    npm start            # http://localhost:8120  (sem chave = NAI em modo demonstração)

## Antes de publicar — trocar em `data/config.json`
- `whatsapp` (só números, com 55 + DDD) — hoje é um número de exemplo
- `link_pagamento_nai` — link de pagamento (Asaas/TRILUMEN) do acesso pleno
- `preco_nai`, `mensagens_gratis` (padrão 6), `instagram`, `email`
- `depoimentos_ilustrativos: false` só depois de trocar os textos de exemplo em `public/js/main.js` (DEPOIMENTOS) por relatos reais autorizados

## NAI
1. Questionário (9 perguntas) → `POST /api/nai/teia` monta a teia (nós = padrões, fios = como um alimenta o outro).
2. Conversa → `POST /api/nai/chat`. O prompt amarra cada resposta à teia; limite grátis controlado no servidor (sessão + IP).
3. Na última mensagem grátis aparece o portão: acesso pleno (pagamento), WhatsApp da Nina, conhecer TRILUMEN.
- Risco (suicídio/autolesão) é detectado antes da IA → resposta fixa com CVV 188 / SAMU 192; nunca conta no limite nem mostra venda.
- IA: SDK oficial da Anthropic, modelo `NAI_MODEL` (padrão `claude-opus-5-5`, effort low, fallback de recusa ligado). Chave em `ANTHROPIC_API_KEY` no Render.

## Publicar (Render)
`render.yaml` pronto: novo Web Service a partir do repositório, definir `ANTHROPIC_API_KEY`, apontar o domínio ninaamerico.com.br.

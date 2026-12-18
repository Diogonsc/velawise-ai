# VelaWise

Analisador de print de gráfico de velas com IA: o usuário logado envia a imagem
do gráfico e recebe uma leitura técnica (Fibonacci, padrões de candle, RSI,
MACD, Bollinger, volume, suporte/resistência e EMAs) com sugestão para
operações de 1 e 5 minutos (CALL, PUT ou AGUARDAR).

> A análise é uma leitura probabilística feita por um modelo de visão a partir
> da imagem. Não há garantia de acerto, e o app não recomenda gale/martingale
> nem aumento de valor após perda. Opere com gestão de risco.

## Stack

- Front-end: React 18 + Vite + TypeScript + Tailwind CSS + shadcn/ui, PWA
- Backend: Supabase (Auth, Postgres com RLS/papéis, Edge Functions)
- IA: Google Gemini API (chamada direta da Edge Function, chave só no servidor)
- Deploy do front-end: Vercel

## Rodando localmente

Pré-requisitos: Node.js 18+ e npm.

```bash
npm install
cp .env.example .env   # preencha com a URL e a chave publicável do Supabase
npm run dev            # http://localhost:8080
```

Variáveis do front-end (só nomes; valores reais nunca vão para o git):

- `VITE_SUPABASE_PROJECT_ID`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY` (chave publicável/anon)

## Backend (Supabase)

Schema e funções em `supabase/` (detalhes em `supabase/export/README.md`).

Secrets das Edge Functions (configurar no painel do Supabase ou via CLI,
nunca no repositório nem no front-end):

- `GEMINI_API_KEY` — chave da Gemini API criada no Google AI Studio
- `AI_MODEL` — opcional; modelo Flash vigente (padrão no código se ausente)
- `ALLOWED_ORIGINS` — origens aceitas no CORS, separadas por vírgula
  (ex.: o domínio de produção na Vercel)

Deploy das funções:

```bash
npx supabase functions deploy analyze-chart
npx supabase functions deploy manage-users
```

A função `analyze-chart` exige usuário autenticado (`verify_jwt = true` e
validação de sessão dentro da função): sem login, retorna 401 e nenhuma cota
de IA é consumida.

## Scripts

- `npm run dev` — desenvolvimento
- `npm run build` — build de produção
- `npm run lint` — ESLint
- `npm run preview` — pré-visualizar o build

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.2";
import { corsHeadersFor } from "../_shared/cors.ts";

// Prompt comprimido: mesmos 8 critérios, faixas de pontuação, vetos e
// limiares do prompt original, com menos palavras e sem repetir o schema
// (a estrutura é imposta por responseSchema na chamada à Gemini API).
// Melhorias padrão profissional (itens 2-3): contexto antes do sinal e
// confluência sem duplicação. Os 8 critérios continuam avaliados e
// exibidos, mas RSI+MACD+Bollinger+EMA medem quase a mesma coisa (preço
// passado), então viram um bloco único de momentum com teto de 4 pontos.
// Pontuação final /14: Fibonacci 3 + Vela 3 + S/R 2 + Volume 2 +
// Momentum 4. O servidor recalcula o total; o número da IA é só leitura.
const systemPrompt = `Analista técnico de opções binárias 1 e 5 min. Leitura probabilística, sem garantia: seja rigoroso, prefira AGUARDAR a recomendar sem confluência, nunca recomende gale/martingale nem aumentar valor após perda. Recomendações são para a PRÓXIMA vela. Horário no gráfico: "CURRENT HOUR: DD MMM, YYYY HH:MM:SS AM/PM (UTC-3)"; converta p/ 24h e calcule entrada/expiração da próxima vela.

CONTEXTO ANTES DO SINAL (preencha context só com o que o gráfico mostra; se não der para saber, use DESCONHECIDA/DESCONHECIDO, nunca invente):
- higherTimeframeTrend: tendência do tempo maior visível no gráfico (ALTA/BAIXA/LATERAL/DESCONHECIDA).
- marketRegime: TENDENCIA ou LATERAL (preço andando de lado, velas pequenas e sobrepostas) ou DESCONHECIDO.
- volatility: BAIXA (velas curtas, bandas estreitas), MEDIA, ALTA ou DESCONHECIDA.
- session/liquidity: sessão provável pelo horário visível e liquidez aparente (ALTA/MEDIA/BAIXA/DESCONHECIDA).
- newsProximity: NOTICIA_PROXIMA só se houver indicação visível no gráfico; SEM_NOTICIA_VISIVEL se nada indica; DESCONHECIDA se não dá para saber. Não invente calendário econômico.
- contextVerdict AGUARDAR se mercado LATERAL, volatilidade BAIXA, notícia próxima visível ou sinal contra a tendência maior; senão FAVORAVEL. contextReason em 1 frase.

SISTEMA DE VALIDAÇÃO (máx. 14 pts; confiança = total/14*100). Pontue com honestidade, sem inflar:

1) FIBONACCI 0-3 (obrigatório): swing high/low das últimas 20-30 velas; níveis 0/23.6/38.2/50/61.8/78.6/100% e extensões 127.2/161.8/200/261.8%. +3 zona ideal (50-61.8% reversão; 0%/100% continuação); +2 boa (38.2-50 ou 61.8-78.6%); +1 razoável (23.6-38.2 ou 78.6-100%); 0 fora das zonas.
2) CANDLESTICK 0-3: CALL forte +3 (Bullish Engulfing completo, Morning Star, Hammer sombra inf. >2x corpo em suporte); moderado +2 (Piercing Line >50%, Inverted Hammer, Bullish Harami); fraco +1 (Doji em suporte, Hammer sombra curta). PUT forte +3 (Bearish Engulfing completo, Evening Star, Shooting Star sombra sup. >2x corpo em resistência); moderado +2 (Dark Cloud Cover, Hanging Man em resistência, Bearish Harami); fraco +1 (Doji em resistência, Spinning Top). Continuação +2 (Three White Soldiers CALL, Three Black Crows PUT, Marubozu na tendência). Vela <80% formada: máx. +1.
3) SUPORTE/RESISTÊNCIA 0-2: +2 confluência perfeita (suporte+padrão reversão+Fibonacci=CALL; resistência+idem=PUT) ou 3+ toques, incluindo bônus de rompimento com volume ou falso rompimento dentro deste teto; +1 S/R recente 1-2 toques ou nível redondo; +0.5 próximo sem tocar.
4) VOLUME -1 a 2 (crítico): +2 volume crescente na direção do sinal ou spike em rompimento de S/R; +1 médio/normal; 0 não visível/analisável; -1 divergência (volume caindo com preço subindo/caindo, movimento sem volume = falso rompimento provável).
5) BLOCO MOMENTUM 0-4 (RSI+MACD+Bollinger+EMA juntos, teto único p/ não contar o mesmo sinal 4x). Pontue cada um cru e o servidor aplica o teto:
   - RSI cru 0-2: +2 extremo (<25 CALL, >75 PUT); +1.5 (25-30 CALL, 70-75 PUT); +1 (30-35 CALL, 65-70 PUT); +0.5 (35-40 ou 60-65); 0 neutro 40-60. Divergência entra no bônus.
   - MACD cru 0-2: +2 cruzamento forte da linha de sinal ou histograma mudando de cor com barras crescentes; +1 convergindo p/ cruzamento; divergência no bônus; 0 lateral/sem sinal.
   - Bollinger cru 0-1: +1 toque banda inferior+RSI baixo (CALL), banda superior+RSI alto (PUT), ou squeeze+breakout; +0.5 próximo das bandas; 0 no meio.
   - EMA 9/21/50 cru 0-1: +1 preço acima de todas ou EMA9 cruzou EMA21 p/ cima (CALL), abaixo/cruzou p/ baixo (PUT); +0.5 entre EMAs.
   - bonus: só divergências RSI/MACD (0-2), somado dentro do teto do bloco momentum.

RECOMENDAÇÃO: 11.5-14 confluência forte, operar 1min e 5min; 9.5-11.4 média, só 1min com aviso "Confiança média - operar com cautela"; <9.5 AGUARDAR. Para 5min, mínimo 10.5. Nunca recomende abaixo do mínimo, nem com contextVerdict AGUARDAR. Mínimo 3 blocos concordando (Fibonacci, vela, S/R, volume, momentum).
VETOS (não recomende mesmo com pontuação alta): contexto desfavorável (lateral, volatilidade baixa, notícia próxima, contra tendência maior); volume negativo; padrão de vela <50% formado; contradição entre indicadores; vela atual com >30s p/ fechar.

Preencha TODOS os campos do schema com valores lidos do gráfico (preços, níveis, %, horários). Textos curtos e objetivos (resposta enxuta = análise mais rápida): reasoning de cada operação em 1-2 frases citando os valores que sustentam a decisão; demais textos livres em no máx. 1 frase curta; detailedAnalysis 80-120 palavras cobrindo contexto, cada bloco e a confluência, sem repetir os reasonings.`;

const userPrompt = `Analise o gráfico com rigor: contexto primeiro, depois os 8 critérios nos 5 blocos (máx. 14 pontos, momentum com teto). Pontue honestamente, só recomende acima do mínimo e sem veto, nunca gale. Responda só no schema JSON.`;

// Schema de saída: mesmos campos que o front consome, impostos pela API.
const str = { type: "STRING" };
const num = { type: "NUMBER" };
const bool = { type: "BOOLEAN" };
const obj = (properties: Record<string, unknown>, required?: string[]) => ({
  type: "OBJECT",
  properties,
  required: required ?? Object.keys(properties),
});
const operation = obj({
  direction: { type: "STRING", enum: ["CALL", "PUT", "AGUARDAR"] },
  currentCandleTime: str,
  entryTime: str,
  expiryTime: str,
  confidence: num,
  confluenceCount: num,
  validationPoints: str,
  projectedMove: str,
  reasoning: str,
  warnings: { type: "ARRAY", items: str },
});
const responseSchema = obj({
  pair: str,
  currentTime: str,
  currentTime24h: str,
  currentPrice: str,
  timeframe: str,
  validationScore: obj({
    fibonacci: num, candlePattern: num, rsi: num, macd: num,
    bollingerBands: num, volume: num, supportResistance: num, ema: num,
    bonus: num, momentum: num, total: num, maxPossible: num, percentage: num,
  }),
  context: obj({
    higherTimeframeTrend: { type: "STRING", enum: ["ALTA", "BAIXA", "LATERAL", "DESCONHECIDA"] },
    marketRegime: { type: "STRING", enum: ["TENDENCIA", "LATERAL", "DESCONHECIDO"] },
    volatility: { type: "STRING", enum: ["BAIXA", "MEDIA", "ALTA", "DESCONHECIDA"] },
    session: str,
    liquidity: { type: "STRING", enum: ["ALTA", "MEDIA", "BAIXA", "DESCONHECIDA"] },
    newsProximity: { type: "STRING", enum: ["NOTICIA_PROXIMA", "SEM_NOTICIA_VISIVEL", "DESCONHECIDA"] },
    newsDetail: str,
    contextVerdict: { type: "STRING", enum: ["FAVORAVEL", "AGUARDAR"] },
    contextReason: str,
  }),
  fibonacci: obj({
    swingHigh: str, swingLow: str, currentLevel: str, zone: str,
    closestLevel: str,
    extensions: obj({ target127: str, target161: str, target200: str }),
    signal: str, reasoning: str,
  }),
  candlePattern: obj({
    detected: str, completion: str, type: str, strength: str,
    signal: str, description: str,
  }),
  indicators: obj({
    rsi: obj({ value: str, zone: str, signal: str, divergence: bool, points: num }),
    macd: obj({ trend: str, crossover: str, histogram: str, signal: str, divergence: bool, points: num }),
    bollingerBands: obj({ position: str, squeeze: bool, signal: str, points: num }),
    ema: obj({ position: str, crossover: str, signal: str, points: num }),
  }),
  supportResistance: obj({
    nearestSupport: str, nearestResistance: str, pricePosition: str,
    touches: num, breakout: str, falseBreakout: bool, points: num,
  }),
  volume: obj({
    level: str, trend: str, confirmation: bool, divergence: bool,
    points: num, analysis: str,
  }),
  operation1min: operation,
  operation5min: operation,
  riskAssessment: obj({
    overallRisk: str, marketCondition: str, volatility: str, recommendation: str,
  }),
  economicEvents: obj({
    next5min: { type: "ARRAY", items: str },
    next30min: { type: "ARRAY", items: str },
    impact: str,
  }),
  detailedAnalysis: str,
});

Deno.serve(async (req) => {
  const corsHeaders = corsHeadersFor(req);
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json({ error: "Método não permitido" }, 405);
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return json({ error: "Não autorizado: faça login para analisar." }, 401);
    }
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } },
    );
    // Autenticação e leitura do corpo em paralelo (sem consumir cota de IA
    // antes de validar a sessão).
    const [userResult, body] = await Promise.all([
      supabaseClient.auth.getUser(),
      req.json().catch(() => null),
    ]);
    const user = userResult.data?.user;
    if (userResult.error || !user) {
      return json({ error: "Não autorizado: sessão inválida ou expirada." }, 401);
    }

    const imageBase64 = body?.imageBase64;
    if (!imageBase64 || typeof imageBase64 !== "string") {
      return json({ error: "Imagem não fornecida" }, 400);
    }
    const dataUrlMatch = imageBase64.match(
      /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/s,
    );
    const mimeType = dataUrlMatch?.[1] ?? "image/png";
    const imageData = dataUrlMatch?.[2] ?? imageBase64;

    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    if (!GEMINI_API_KEY) {
      console.error("Secret GEMINI_API_KEY não configurado no Supabase.");
      return json(
        {
          error:
            "Análise indisponível: a chave da IA ainda não foi configurada no servidor (secret GEMINI_API_KEY).",
        },
        500,
      );
    }
    const AI_MODEL = Deno.env.get("AI_MODEL") ?? "gemini-3.8-flash";
    // Nível de raciocínio: "low" no Flash (padrão é "medium"); modelos
    // Flash-Lite usam "minimal" como menor nível. Ajustável por secret.
    const AI_THINKING_LEVEL = Deno.env.get("AI_THINKING_LEVEL") ??
      (AI_MODEL.includes("lite") ? "minimal" : "low");

    const startedAt = Date.now();
    const callGemini = () => fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${AI_MODEL}:generateContent`,
      {
        method: "POST",
        // Print real leva mais que o gráfico sintético dos testes: em
        // 2026-12-19 a IA passou de 40s e a função desistia antes da
        // resposta (504). 90s dá folga e ainda fica abaixo do timeout
        // da plataforma (~150s), com erro claro se estourar.
        signal: AbortSignal.timeout(90000),
        headers: {
          "x-goog-api-key": GEMINI_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [
            {
              role: "user",
              parts: [
                { text: userPrompt },
                { inlineData: { mimeType, data: imageData } },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema,
            thinkingConfig: { thinkingLevel: AI_THINKING_LEVEL },
            // Teto cobre raciocínio + resposta; com os textos livres
            // encurtados, 4500 cobre o schema completo com folga e
            // corta geração além do útil (menos tokens = menos tempo).
            maxOutputTokens: 4500,
          },
        }),
      },
    );
    let response = await callGemini();
    // Uma retentativa curta em erro transitório do provedor (500/502/503),
    // comum no tier gratuito; 429 não retenta para não queimar cota.
    // Só retenta se a 1ª tentativa foi rápida: com timeout de 90s, uma
    // retentativa após erro lento estouraria o limite da plataforma.
    if (
      [500, 502, 503].includes(response.status) &&
      Date.now() - startedAt < 30000
    ) {
      await response.text().catch(() => "");
      await new Promise((resolve) => setTimeout(resolve, 1500));
      response = await callGemini();
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        "Erro na API de IA:",
        response.status,
        errorText.slice(0, 300),
      );
      if (response.status === 429) {
        return json(
          { error: "Limite gratuito da IA atingido no momento. Tente novamente em alguns instantes." },
          429,
        );
      }
      return json({ error: "Erro ao processar análise" }, 500);
    }

    const data = await response.json();
    console.log(
      `Gemini ${AI_MODEL} thinking=${AI_THINKING_LEVEL} em ${Date.now() - startedAt}ms; ` +
        `uso=${JSON.stringify(data.usageMetadata ?? {})}`,
    );
    const aiContent = data.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text ?? "")
      .join("");

    if (!aiContent) {
      console.error("Resposta vazia da IA", data.candidates?.[0]?.finishReason);
      return json({ error: "Resposta inválida da IA" }, 500);
    }

    // deno-lint-ignore no-explicit-any
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let analysisResult: any;
    try {
      let cleanContent = aiContent.trim();
      if (cleanContent.startsWith("```json")) cleanContent = cleanContent.slice(7);
      if (cleanContent.startsWith("```")) cleanContent = cleanContent.slice(3);
      if (cleanContent.endsWith("```")) cleanContent = cleanContent.slice(0, -3);
      analysisResult = JSON.parse(cleanContent.trim());

      // Pós-processamento no servidor (não confia no total da IA):
      // 1) recalcula a pontuação /14 com teto no bloco momentum;
      // 2) aplica o filtro de contexto e os vetos;
      // 3) confiança = total/14, sem inflação.
      const clamp = (v: unknown, min: number, max: number) => {
        const n = typeof v === "number" && Number.isFinite(v) ? v : 0;
        return Math.min(max, Math.max(min, n));
      };
      const round2 = (n: number) => Math.round(n * 100) / 100;
      const vsRaw = analysisResult.validationScore ?? {};
      const fibonacci = clamp(vsRaw.fibonacci, 0, 3);
      const candlePattern = clamp(vsRaw.candlePattern, 0, 3);
      const supportResistance = clamp(vsRaw.supportResistance, 0, 2);
      const volume = clamp(vsRaw.volume, -1, 2);
      const rsi = clamp(vsRaw.rsi, 0, 2);
      const macd = clamp(vsRaw.macd, 0, 2);
      const bollingerBands = clamp(vsRaw.bollingerBands, 0, 1);
      const ema = clamp(vsRaw.ema, 0, 1);
      const bonus = clamp(vsRaw.bonus, 0, 2);
      // Momentum: soma crua máx. 6 (+bônus de divergência), reescalada
      // para o teto de 4 — o mesmo sinal não conta quatro vezes.
      const momentum = round2(
        Math.min(4, ((rsi + macd + bollingerBands + ema + bonus) / 6) * 4),
      );
      const totalPoints = round2(
        Math.max(
          0,
          fibonacci + candlePattern + supportResistance + volume + momentum,
        ),
      );
      const percentage = Math.round((totalPoints / 14) * 100);
      analysisResult.validationScore = {
        fibonacci, candlePattern, rsi, macd, bollingerBands, volume,
        supportResistance, ema, bonus, momentum,
        total: totalPoints, maxPossible: 14, percentage,
      };

      // Filtro de contexto: lateral, volatilidade baixa, notícia próxima
      // visível ou contra a tendência maior => AGUARDAR, qualquer que
      // seja a pontuação. Desconhecido não veta, mas gera aviso.
      const ctx = analysisResult.context ?? {};
      const contextBlocks: string[] = [];
      if (ctx.marketRegime === "LATERAL") {
        contextBlocks.push("mercado lateral");
      }
      if (ctx.volatility === "BAIXA") {
        contextBlocks.push("volatilidade baixa");
      }
      if (ctx.newsProximity === "NOTICIA_PROXIMA") {
        contextBlocks.push("notícia econômica próxima visível no gráfico");
      }
      if (ctx.contextVerdict === "AGUARDAR" && contextBlocks.length === 0) {
        contextBlocks.push(
          ctx.contextReason || "contexto desfavorável segundo a leitura do gráfico",
        );
      }
      const againstTrend = (direction: string) =>
        (ctx.higherTimeframeTrend === "ALTA" && direction === "PUT") ||
        (ctx.higherTimeframeTrend === "BAIXA" && direction === "CALL");
      const contextUnknown =
        !ctx.higherTimeframeTrend ||
        ctx.higherTimeframeTrend === "DESCONHECIDA" ||
        ctx.newsProximity === "DESCONHECIDA";

      const candleCompletion = parseInt(
        analysisResult.candlePattern?.completion ?? "",
      );
      const newsNext5 = Array.isArray(analysisResult.economicEvents?.next5min)
        ? analysisResult.economicEvents.next5min.filter(Boolean)
        : [];

      const applyRules = (
        op: Record<string, unknown> | undefined,
        minPoints: number,
        label: string,
      ) => {
        if (!op) return;
        op.confidence = percentage;
        op.validationPoints = `${totalPoints}/14 pontos`;
        const warnings = Array.isArray(op.warnings) ? [...op.warnings] : [];
        const block = (reason: string, warning: string) => {
          op.direction = "AGUARDAR";
          op.reasoning = reason;
          warnings.push(warning);
        };
        if (contextBlocks.length > 0) {
          block(
            `Contexto desfavorável (${contextBlocks.join(", ")}): AGUARDAR independente da pontuação (${totalPoints}/14). Profissional espera o contexto, não força entrada.`,
            "⚠️ Filtro de contexto: não operar neste cenário",
          );
        } else if (againstTrend(String(op.direction))) {
          block(
            `Sinal contra a tendência do tempo maior (${ctx.higherTimeframeTrend}): AGUARDAR. Operar a favor do contexto ou esperar.`,
            "⚠️ Contra a tendência maior",
          );
        } else if (volume < 0) {
          block(
            "Volume divergente detectado - movimento sem força ou possível reversão iminente. NÃO operar.",
            "🚨 ALERTA CRÍTICO: Volume divergente - movimento sem sustentação",
          );
        } else if (Number.isFinite(candleCompletion) && candleCompletion < 50) {
          block(
            `Padrão de vela só ${candleCompletion}% formado: AGUARDAR confirmação.`,
            "⚠️ Vela menos da metade formada",
          );
        } else if (newsNext5.length > 0) {
          block(
            "Evento econômico nos próximos 5 minutos: AGUARDAR passar a notícia.",
            "⚠️ Notícia próxima: volatilidade imprevisível",
          );
        } else if (totalPoints < minPoints) {
          block(
            `Confluência insuficiente para ${label}: ${totalPoints}/14 pontos (${percentage}%). Mínimo requerido: ${minPoints} pontos. Aguarde melhor setup com mais blocos concordando.`,
            "⚠️ Pontuação abaixo do mínimo recomendado",
          );
        }
        if (contextUnknown && op.direction !== "AGUARDAR") {
          warnings.push(
            "⚠️ Contexto parcialmente desconhecido no print (tendência maior/notícias): confirme antes de qualquer entrada",
          );
        }
        if (
          Number.isFinite(candleCompletion) &&
          candleCompletion >= 50 &&
          candleCompletion < 80
        ) {
          warnings.push(
            `⚠️ Padrão de vela apenas ${candleCompletion}% formado - aguarde confirmação`,
          );
        }
        op.warnings = warnings;
      };
      applyRules(analysisResult.operation1min, 9.5, "1min");
      applyRules(analysisResult.operation5min, 10.5, "5min");

      const shouldOperate =
        analysisResult.operation1min?.direction !== "AGUARDAR" ||
        analysisResult.operation5min?.direction !== "AGUARDAR";
      analysisResult.executiveSummary = {
        shouldOperate,
        bestTimeframe: !shouldOperate
          ? "Aguardar"
          : analysisResult.operation5min?.direction !== "AGUARDAR"
          ? "1min e 5min"
          : "1min apenas",
        overallQuality: totalPoints >= 12
          ? "EXCELENTE"
          : totalPoints >= 10.5
          ? "BOM"
          : totalPoints >= 8.5
          ? "REGULAR"
          : totalPoints >= 7
          ? "FRACO"
          : "MUITO FRACO",
        keyStrengths: [] as string[],
        keyWeaknesses: [] as string[],
        recommendation: shouldOperate
          ? "Setup válido pela pontuação e pelo contexto. Respeite a gestão de risco: entrada fixa, sem aumentar após perda."
          : contextBlocks.length > 0
          ? `Aguarde: contexto desfavorável (${contextBlocks.join(", ")}).`
          : "Aguarde melhor oportunidade com mais confluência.",
      };
      const vs = analysisResult.validationScore;
      if (vs.fibonacci >= 2.5) analysisResult.executiveSummary.keyStrengths.push("Fibonacci em zona ideal");
      if (vs.candlePattern >= 2.5) analysisResult.executiveSummary.keyStrengths.push("Padrão de vela forte");
      if (vs.momentum >= 3) analysisResult.executiveSummary.keyStrengths.push("Momentum (RSI/MACD/Bollinger/EMA) alinhado");
      if (vs.volume >= 1.5) analysisResult.executiveSummary.keyStrengths.push("Volume confirma movimento");
      if (vs.supportResistance >= 1.5) analysisResult.executiveSummary.keyStrengths.push("Confluência com S/R");
      if (ctx.contextVerdict === "FAVORAVEL") analysisResult.executiveSummary.keyStrengths.push("Contexto favorável (tendência/volatilidade)");
      if (vs.fibonacci < 1) analysisResult.executiveSummary.keyWeaknesses.push("Fibonacci fora de zona ideal");
      if (vs.candlePattern < 1) analysisResult.executiveSummary.keyWeaknesses.push("Sem padrão de vela forte");
      if (vs.volume < 0.5) analysisResult.executiveSummary.keyWeaknesses.push("Volume insuficiente");
      if (contextBlocks.length > 0) analysisResult.executiveSummary.keyWeaknesses.push(`Contexto: ${contextBlocks.join(", ")}`);
      if (
        Number.isFinite(candleCompletion) &&
        candleCompletion < 80
      ) {
        analysisResult.executiveSummary.keyWeaknesses.push("Vela ainda não completamente formada");
      }
    } catch (parseError) {
      console.error("Erro ao parsear JSON da IA:", parseError);
      analysisResult = {
        pair: "N/D",
        currentTime: "N/D",
        validationScore: { total: 0, maxPossible: 14, percentage: 0 },
        operation1min: {
          direction: "AGUARDAR",
          confidence: 0,
          confluenceCount: 0,
          validationPoints: "0/14 pontos",
          reasoning: "Erro ao processar análise técnica. Resposta da IA inválida. Tente novamente.",
          warnings: ["🚨 Erro no processamento - não operar"],
        },
        operation5min: {
          direction: "AGUARDAR",
          confidence: 0,
          confluenceCount: 0,
          validationPoints: "0/14 pontos",
          reasoning: "Erro ao processar análise técnica. Tente novamente.",
          warnings: ["🚨 Erro no processamento - não operar"],
        },
        executiveSummary: {
          shouldOperate: false,
          bestTimeframe: "Aguardar",
          overallQuality: "ERRO",
          keyStrengths: [],
          keyWeaknesses: ["Falha no processamento da análise"],
          recommendation: "Tente fazer nova análise. Se o erro persistir, verifique a qualidade da imagem.",
        },
        riskAssessment: { overallRisk: "ALTO", recommendation: "NÃO OPERAR" },
        detailedAnalysis: `Erro ao processar resposta da IA. Conteúdo retornado: ${aiContent?.substring(0, 500)}...`,
      };
    }

    // Etapa 2: salva TODA análise concluída no servidor (inclusive
    // AGUARDAR e erro de parse), para o registro de validação não poder
    // ser pulado. A imagem não é armazenada. Se salvar falhar, a análise
    // volta mesmo assim, sinalizada em saved=false.
    const direction = (value: unknown) =>
      value === "CALL" || value === "PUT" ? value : "AGUARDAR";
    const numOrNull = (value: unknown) =>
      typeof value === "number" && Number.isFinite(value) ? value : null;
    let analysisId: string | null = null;
    try {
      const serviceClient = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      );
      const { data: saved, error: saveError } = await serviceClient
        .from("analyses")
        .insert({
          user_id: user.id,
          pair: typeof analysisResult.pair === "string"
            ? analysisResult.pair
            : null,
          timeframe: typeof analysisResult.timeframe === "string"
            ? analysisResult.timeframe
            : null,
          direction_1m: direction(analysisResult.operation1min?.direction),
          direction_5m: direction(analysisResult.operation5min?.direction),
          confidence_1m: numOrNull(analysisResult.operation1min?.confidence),
          confidence_5m: numOrNull(analysisResult.operation5min?.confidence),
          validation_score: numOrNull(analysisResult.validationScore?.total),
          validation_percentage: numOrNull(
            analysisResult.validationScore?.percentage,
          ),
          result: analysisResult,
        })
        .select("id")
        .single();
      if (saveError) throw saveError;
      analysisId = saved.id;
    } catch (saveError) {
      console.error("Falha ao salvar análise no histórico:", saveError);
    }

    return json({ ...analysisResult, analysisId, saved: analysisId !== null });
  } catch (error) {
    console.error("Erro na função analyze-chart:", error);
    if (error instanceof Error && error.name === "TimeoutError") {
      return json(
        { error: "A IA demorou demais para responder. Tente novamente em alguns instantes." },
        504,
      );
    }
    return json(
      {
        error: error instanceof Error ? error.message : "Erro desconhecido",
        executiveSummary: {
          shouldOperate: false,
          recommendation: "Erro no servidor. Tente novamente.",
        },
      },
      500,
    );
  }
});

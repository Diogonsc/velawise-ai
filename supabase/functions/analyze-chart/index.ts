import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.2";
import { corsHeadersFor } from "../_shared/cors.ts";

// Prompt comprimido: mesmos 8 critérios, faixas de pontuação, vetos e
// limiares do prompt original, com menos palavras e sem repetir o schema
// (a estrutura é imposta por responseSchema na chamada à Gemini API).
const systemPrompt = `Analista técnico de opções binárias 1 e 5 min. Leitura probabilística, sem garantia: seja rigoroso, prefira AGUARDAR a recomendar sem confluência, nunca recomende gale/martingale nem aumentar valor após perda. Recomendações são para a PRÓXIMA vela. Horário no gráfico: "CURRENT HOUR: DD MMM, YYYY HH:MM:SS AM/PM (UTC-3)"; converta p/ 24h e calcule entrada/expiração da próxima vela.

SISTEMA DE VALIDAÇÃO (máx. 18 pts; confiança = total/18*100). Pontue com honestidade, sem inflar:

1) FIBONACCI 0-3 (obrigatório): swing high/low das últimas 20-30 velas; níveis 0/23.6/38.2/50/61.8/78.6/100% e extensões 127.2/161.8/200/261.8%. +3 zona ideal (50-61.8% reversão; 0%/100% continuação); +2 boa (38.2-50 ou 61.8-78.6%); +1 razoável (23.6-38.2 ou 78.6-100%); 0 fora das zonas. 50-61.8%+S/R = reversão forte; 38.2% = retração fraca/continuação.
2) CANDLESTICK 0-3: CALL forte +3 (Bullish Engulfing completo, Morning Star, Hammer sombra inf. >2x corpo em suporte); moderado +2 (Piercing Line >50%, Inverted Hammer, Bullish Harami); fraco +1 (Doji em suporte, Hammer sombra curta). PUT forte +3 (Bearish Engulfing completo, Evening Star, Shooting Star sombra sup. >2x corpo em resistência); moderado +2 (Dark Cloud Cover, Hanging Man em resistência, Bearish Harami); fraco +1 (Doji em resistência, Spinning Top). Continuação +2 (Three White Soldiers CALL, Three Black Crows PUT, Marubozu na tendência). Vela <80% formada: máx. +1.
3) RSI 0-2: +2 extremo (<25 CALL, >75 PUT); +1.5 (25-30 CALL, 70-75 PUT); +1 (30-35 CALL, 65-70 PUT); +0.5 (35-40 ou 60-65); 0 neutro 40-60. Divergência preço×RSI: +1 bônus.
4) MACD 0-2: +2 cruzamento forte da linha de sinal (cima CALL, baixo PUT) ou histograma mudando de cor com barras crescentes; +1 convergindo p/ cruzamento ou histograma diminuindo contra; divergência +1 bônus; 0 lateral/sem sinal.
5) BOLLINGER 0-1: +1 toque banda inferior+RSI baixo (CALL), banda superior+RSI alto (PUT), ou squeeze+breakout na direção do rompimento; +0.5 próximo das bandas; 0 no meio.
6) VOLUME -1 a 2 (crítico): +2 volume crescente na direção do sinal ou spike em rompimento de S/R; +1 médio/normal; 0 não visível/analisável; -1 divergência (volume caindo com preço subindo/caindo, movimento sem volume = falso rompimento provável).
7) SUPORTE/RESISTÊNCIA 0-2: +2 confluência perfeita (suporte+padrão reversão+Fibonacci=CALL; resistência+idem=PUT) ou 3+ toques; +1 S/R recente 1-2 toques ou nível redondo; +0.5 próximo sem tocar. Rompimento com volume +2 bônus na direção; falso rompimento (rompeu e voltou) +2 reversão.
8) EMA 9/21/50 0-1: +1 preço acima de todas ou EMA9 cruzou EMA21 p/ cima (CALL), abaixo de todas ou cruzou p/ baixo (PUT); +0.5 entre EMAs.

RECOMENDAÇÃO: 15-18 confluência forte, operar 1min e 5min; 12-14 média, só 1min com aviso "Confiança média - operar com cautela"; 9-11 AGUARDAR (confluência insuficiente); <9 AGUARDAR (sem sinal). Nunca recomende com <12 pts. Mínimo 3 sinais concordando.
VETOS (não recomende mesmo com pontuação alta): volume negativo; padrão de vela <50% formado; contradição entre indicadores (ex. RSI baixo + MACD baixa); evento econômico importante nos próximos 5 min; vela atual com >30s p/ fechar.

Preencha TODOS os campos do schema com valores lidos do gráfico (preços, níveis, %, horários). Textos objetivos: reasoning de cada operação em 2-3 frases citando os valores que sustentam a decisão; detailedAnalysis 120-180 palavras cobrindo cada indicador e a confluência, sem repetir os reasonings.`;

const userPrompt = `Analise o gráfico com rigor pelo sistema de 18 pontos: aplique os 8 critérios, pontue honestamente, só recomende com ≥12 pontos e sem veto, nunca gale. Responda só no schema JSON.`;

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
    bonus: num, total: num, maxPossible: num, percentage: num,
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
        // Sem teto, um provedor travado segura a função até o timeout da
        // plataforma (~150s). 40s falha rápido com erro claro.
        signal: AbortSignal.timeout(40000),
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
            // Teto cobre raciocínio + resposta; dimensionado p/ a resposta
            // completa do schema com folga, sem deixar gerar além do útil.
            maxOutputTokens: 6000,
          },
        }),
      },
    );
    let response = await callGemini();
    // Uma retentativa curta em erro transitório do provedor (500/502/503),
    // comum no tier gratuito; 429 não retenta para não queimar cota.
    if ([500, 502, 503].includes(response.status)) {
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

      // Validação rigorosa pós-processamento (inalterada).
      const totalPoints = analysisResult.validationScore?.total || 0;
      const confidenceThreshold = 70;

      if (analysisResult.operation1min) {
        const conf1min = analysisResult.operation1min.confidence || 0;
        if (conf1min < confidenceThreshold || totalPoints < 12) {
          analysisResult.operation1min.direction = "AGUARDAR";
          analysisResult.operation1min.reasoning = `Confluência insuficiente: ${totalPoints}/18 pontos (${Math.round(totalPoints / 18 * 100)}%). Mínimo requerido: 12 pontos (70%). Aguarde melhor setup com mais indicadores concordando.`;
          analysisResult.operation1min.warnings = [
            ...(analysisResult.operation1min.warnings || []),
            "⚠️ Pontuação abaixo do mínimo recomendado",
            "Aguarde confluência de pelo menos 12 pontos para operar com segurança",
          ];
        }
        if (
          analysisResult.candlePattern?.completion &&
          parseInt(analysisResult.candlePattern.completion) < 80
        ) {
          analysisResult.operation1min.warnings = [
            ...(analysisResult.operation1min.warnings || []),
            `⚠️ Padrão de vela apenas ${analysisResult.candlePattern.completion}% formado - aguarde confirmação`,
          ];
          if (analysisResult.operation1min.confidence > 75) {
            analysisResult.operation1min.confidence = 75;
          }
        }
        if (analysisResult.volume?.points && analysisResult.volume.points < 0) {
          analysisResult.operation1min.direction = "AGUARDAR";
          analysisResult.operation1min.reasoning = "Volume divergente detectado - movimento sem força ou possível reversão iminente. NÃO operar.";
          analysisResult.operation1min.warnings = [
            ...(analysisResult.operation1min.warnings || []),
            "🚨 ALERTA CRÍTICO: Volume divergente - movimento sem sustentação",
          ];
        }
      }

      if (analysisResult.operation5min) {
        const conf5min = analysisResult.operation5min.confidence || 0;
        const minConfidence5min = 75;
        if (conf5min < minConfidence5min || totalPoints < 13.5) {
          analysisResult.operation5min.direction = "AGUARDAR";
          analysisResult.operation5min.reasoning = `Para operações de 5 minutos, exigimos confiança mínima de 75% (13.5/18 pontos). Atual: ${totalPoints}/18 pontos (${Math.round(totalPoints / 18 * 100)}%). Aguarde setup mais forte.`;
          analysisResult.operation5min.warnings = [
            ...(analysisResult.operation5min.warnings || []),
            "⚠️ 5min requer maior confluência que 1min",
            "Aguarde pontuação mínima de 13.5 pontos",
          ];
        }
      }

      analysisResult.executiveSummary = {
        shouldOperate: analysisResult.operation1min?.direction !== "AGUARDAR" ||
          analysisResult.operation5min?.direction !== "AGUARDAR",
        bestTimeframe: totalPoints >= 13.5
          ? "1min e 5min"
          : totalPoints >= 12
          ? "1min apenas"
          : "Aguardar",
        overallQuality: totalPoints >= 15
          ? "EXCELENTE"
          : totalPoints >= 13
          ? "BOM"
          : totalPoints >= 11
          ? "REGULAR"
          : totalPoints >= 9
          ? "FRACO"
          : "MUITO FRACO",
        keyStrengths: [] as string[],
        keyWeaknesses: [] as string[],
        recommendation: totalPoints >= 12
          ? "Setup válido para operação. Respeite gestão de risco."
          : "Aguarde melhor oportunidade com mais confluência.",
      };
      const vs = analysisResult.validationScore ?? {};
      if (vs.fibonacci >= 2.5) analysisResult.executiveSummary.keyStrengths.push("Fibonacci em zona ideal");
      if (vs.candlePattern >= 2.5) analysisResult.executiveSummary.keyStrengths.push("Padrão de vela forte");
      if (vs.rsi >= 1.5) analysisResult.executiveSummary.keyStrengths.push("RSI em zona extrema");
      if (vs.volume >= 1.5) analysisResult.executiveSummary.keyStrengths.push("Volume confirma movimento");
      if (vs.supportResistance >= 1.5) analysisResult.executiveSummary.keyStrengths.push("Confluência com S/R");
      if (vs.fibonacci < 1) analysisResult.executiveSummary.keyWeaknesses.push("Fibonacci fora de zona ideal");
      if (vs.candlePattern < 1) analysisResult.executiveSummary.keyWeaknesses.push("Sem padrão de vela forte");
      if (vs.volume < 0.5) analysisResult.executiveSummary.keyWeaknesses.push("Volume insuficiente");
      if (
        analysisResult.candlePattern?.completion &&
        parseInt(analysisResult.candlePattern.completion) < 80
      ) {
        analysisResult.executiveSummary.keyWeaknesses.push("Vela ainda não completamente formada");
      }
    } catch (parseError) {
      console.error("Erro ao parsear JSON da IA:", parseError);
      analysisResult = {
        pair: "N/D",
        currentTime: "N/D",
        validationScore: { total: 0, maxPossible: 18, percentage: 0 },
        operation1min: {
          direction: "AGUARDAR",
          confidence: 0,
          confluenceCount: 0,
          validationPoints: "0/18 pontos",
          reasoning: "Erro ao processar análise técnica. Resposta da IA inválida. Tente novamente.",
          warnings: ["🚨 Erro no processamento - não operar"],
        },
        operation5min: {
          direction: "AGUARDAR",
          confidence: 0,
          confluenceCount: 0,
          validationPoints: "0/18 pontos",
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

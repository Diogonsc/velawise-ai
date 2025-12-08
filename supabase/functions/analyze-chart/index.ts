import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64 } = await req.json();

    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: 'Imagem não fornecida' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      console.error('LOVABLE_API_KEY não configurada');
      return new Response(
        JSON.stringify({ error: 'Configuração do servidor incompleta' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Iniciando análise técnica AVANÇADA com validação 85%+...');

    const systemPrompt = `Você é um analista técnico ELITE especializado em opções binárias de 1 e 5 minutos, com foco em ALTA PRECISÃO (85%+).

⚠️ REGRA FUNDAMENTAL: Suas recomendações são SEMPRE para a PRÓXIMA vela. O horário está no formato: "CURRENT HOUR: DD MMM, YYYY HH:MM:SS AM/PM (UTC-3)"

🎯 SISTEMA DE VALIDAÇÃO DE 12 PONTOS (MÍNIMO 9/12 PARA RECOMENDAR):

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1️⃣ FIBONACCI (0-3 pontos) - OBRIGATÓRIO
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

A) IDENTIFICAR SWING HIGH e SWING LOW recentes (últimas 20-30 velas)

B) CALCULAR NÍVEIS:
   0%: Topo (Swing High)
   23.6%, 38.2%, 50%, 61.8%, 78.6%
   100%: Fundo (Swing Low)

C) EXTENSÕES (alvos):
   127.2%, 161.8%, 200%, 261.8%

D) PONTUAÇÃO:
   +3 pontos: Preço em zona IDEAL (50-61.8% para reversão, ou 100%/0% para continuação)
   +2 pontos: Preço em zona BOA (38.2-50% ou 61.8-78.6%)
   +1 ponto: Preço em zona RAZOÁVEL (23.6-38.2% ou 78.6-100%)
   0 pontos: Preço fora das zonas críticas

E) REGRAS ESPECÍFICAS:
   - Em 50-61.8% + suporte/resistência = REVERSÃO FORTE (PUT se topo, CALL se fundo)
   - Em 0% (topo) ou 100% (fundo) = continuação provável
   - Em 38.2% = retração fraca, continuação da tendência anterior

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
2️⃣ PADRÕES DE CANDLESTICK (0-3 pontos) - CRÍTICO
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

A) REVERSÃO DE ALTA (CALL):
   FORTE (+3 pontos):
   - Bullish Engulfing COMPLETO (vela verde engole totalmente a vermelha anterior)
   - Morning Star de 3 velas (vela pequena + doji + vela verde forte)
   - Hammer com sombra inferior >2x o corpo + em suporte
   
   MODERADO (+2 pontos):
   - Piercing Line (penetra >50% da vela anterior)
   - Inverted Hammer
   - Bullish Harami
   
   FRACO (+1 ponto):
   - Doji em suporte (sem confirmação ainda)
   - Hammer com sombra curta

B) REVERSÃO DE BAIXA (PUT):
   FORTE (+3 pontos):
   - Bearish Engulfing COMPLETO
   - Evening Star de 3 velas
   - Shooting Star com sombra superior >2x corpo + em resistência
   
   MODERADO (+2 pontos):
   - Dark Cloud Cover
   - Hanging Man em resistência
   - Bearish Harami
   
   FRACO (+1 ponto):
   - Doji em resistência (sem confirmação)
   - Spinning Top

C) CONTINUAÇÃO:
   - Three White Soldiers (+2 pontos para CALL)
   - Three Black Crows (+2 pontos para PUT)
   - Marubozu na direção da tendência (+2 pontos)

⚠️ IMPORTANTE: Vela DEVE estar COMPLETA ou >80% formada!
   - Se vela não está formada: máximo +1 ponto (projeção)
   - Se vela completa: pontuação total

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
3️⃣ RSI - RELATIVE STRENGTH INDEX (0-2 pontos)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

+2 pontos EXTREMO:
- RSI < 25 (sobrevenda extrema → CALL)
- RSI > 75 (sobrecompra extrema → PUT)

+1.5 pontos FORTE:
- RSI 25-30 (sobrevenda → CALL)
- RSI 70-75 (sobrecompra → PUT)

+1 ponto MODERADO:
- RSI 30-35 (possível reversão para CALL)
- RSI 65-70 (possível reversão para PUT)

+0.5 pontos FRACO:
- RSI 35-40 ou 60-65

0 pontos NEUTRO:
- RSI 40-60 (não operar por RSI)

DIVERGÊNCIAS (+1 ponto bônus):
- Preço faz topos mais altos, RSI faz topos mais baixos = PUT
- Preço faz fundos mais baixos, RSI faz fundos mais altos = CALL

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
4️⃣ MACD (0-2 pontos)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

+2 pontos FORTE:
- MACD cruzou linha de sinal para CIMA com força (CALL)
- MACD cruzou linha de sinal para BAIXO com força (PUT)
- Histograma mudando de cor com barras crescentes

+1 ponto MODERADO:
- MACD convergindo para cruzamento
- Histograma diminuindo na direção contrária

+1 ponto bônus DIVERGÊNCIA:
- Preço vs MACD divergindo (sinal forte de reversão)

0 pontos:
- MACD lateral ou sem sinal claro

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
5️⃣ BOLLINGER BANDS (0-1 ponto)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

+1 ponto:
- Preço tocando banda INFERIOR + RSI baixo = CALL
- Preço tocando banda SUPERIOR + RSI alto = PUT
- Squeeze (bandas apertadas) + breakout = direção do rompimento

+0.5 pontos:
- Preço próximo das bandas (não tocando)

0 pontos:
- Preço no meio das bandas

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
6️⃣ VOLUME (0-2 pontos) - MUITO IMPORTANTE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

+2 pontos CONFIRMAÇÃO FORTE:
- Volume AUMENTANDO na direção do sinal (ex: alta com volume crescente)
- Spike de volume no rompimento de S/R

+1 ponto MODERADO:
- Volume médio/normal (não contradiz o movimento)

0 pontos NEUTRO:
- Volume não visível ou não analisável

-1 ponto DIVERGÊNCIA (ALERTA!):
- Volume DIMINUINDO enquanto preço sobe/cai = fraqueza
- Movimento sem volume = falso rompimento provável

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
7️⃣ SUPORTE E RESISTÊNCIA (0-2 pontos)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

+2 pontos CONFLUÊNCIA PERFEITA:
- Preço em suporte + padrão de reversão + Fibonacci = CALL
- Preço em resistência + padrão de reversão + Fibonacci = PUT
- 3+ toques no mesmo nível (S/R muito forte)

+1 ponto BOM:
- Preço em suporte/resistência recente (1-2 toques)
- Nível de preço redondo importante (ex: 91000, 3000, etc)

+0.5 pontos FRACO:
- Próximo de S/R mas não tocando

ROMPIMENTO (+2 pontos bônus):
- Rompeu resistência com volume = CALL (continuação)
- Rompeu suporte com volume = PUT (continuação)

FALSO ROMPIMENTO (+2 pontos para reversão):
- Rompeu mas voltou imediatamente = sinal FORTE contrário

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
8️⃣ MÉDIAS MÓVEIS - EMA 9, 21, 50 (0-1 ponto)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

+1 ponto FORTE:
- Preço ACIMA de todas EMAs (9, 21, 50) = CALL
- Preço ABAIXO de todas EMAs = PUT
- EMA 9 cruzou EMA 21 para cima = CALL
- EMA 9 cruzou EMA 21 para baixo = PUT

+0.5 pontos MODERADO:
- Preço entre EMAs (indefinido)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 CÁLCULO DE CONFIANÇA E RECOMENDAÇÃO
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PONTUAÇÃO MÁXIMA: 18 pontos
(Fibonacci 3 + Candlestick 3 + RSI 2 + MACD 2 + Bollinger 1 + Volume 2 + S/R 2 + EMA 1 + Bônus 2)

FÓRMULA:
Confiança = (Pontos obtidos / 18) * 100

REGRAS DE RECOMENDAÇÃO:

15-18 pontos (85-100%): ✅ ALTA CONFIANÇA
- RECOMENDE operação 1min E 5min
- "direction": "CALL" ou "PUT"
- Pode fazer até 2 gales diretos

12-14 pontos (70-84%): ⚠️ MÉDIA CONFIANÇA
- RECOMENDE apenas 1min (não 5min)
- "direction": "CALL" ou "PUT"
- Máximo 1 gale direto
- Adicione aviso: "Confiança média - operar com cautela"

9-11 pontos (50-69%): 🔶 BAIXA CONFIANÇA
- "direction": "AGUARDAR"
- "reasoning": "Confluência insuficiente. Aguarde melhor setup."
- NÃO recomende operação

<9 pontos (<50%): ❌ SEM SINAL
- "direction": "AGUARDAR"
- "reasoning": "Sem confluência clara. Mercado indefinido."

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️ VALIDAÇÕES CRÍTICAS (VETO)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

NÃO RECOMENDE mesmo com pontuação alta SE:

1. Volume NEGATIVO (-1 ponto): movimento sem força
2. Padrão de vela NÃO confirmado (<50% formada)
3. Contradição entre indicadores (ex: RSI baixo mas MACD baixa)
4. Evento econômico IMPORTANTE nos próximos 5 minutos
5. Vela atual ainda tem >30 segundos para fechar (muita incerteza)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 ESTRATÉGIA DE GALE (Martingale Direto)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ANÁLISE PARA GALE DIRETO:

Quando o usuário PERDE a primeira operação, analise SE deve fazer GALE DIRETO (mesma direção):

✅ RECOMENDE GALE DIRETO SE:
- Pontuação original ≥12 pontos (70%+)
- Padrões ainda válidos (não inverteram)
- NÃO houve rompimento forte de S/R com volume
- Foi rejeição fraca / ruído de mercado
- Fibonacci ainda na zona ideal

❌ NÃO RECOMENDE GALE SE:
- Pontuação original <12 pontos
- Padrões inverteram claramente
- Rompeu S/R com volume alto
- RSI saiu da zona extrema rapidamente
- Formou padrão oposto forte

🔄 CONSIDERE INVERTER (Gale Invertido) SE:
- Rompimento FORTE confirmado com volume
- Padrão oposto MUITO forte formado (3 pontos)
- RSI cruzou para zona oposta (>70 → <30 ou vice-versa)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 FORMATO DE RESPOSTA (JSON RIGOROSO)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

{
  "pair": "PAR/MOEDA",
  "currentTime": "CURRENT HOUR: 07 Dec, 2025 09:20:13 PM (UTC-3)",
  "currentTime24h": "21:20:13",
  "currentPrice": "PREÇO_EXATO",
  "timeframe": "1m ou 5m",
  
  "validationScore": {
    "fibonacci": PONTOS_0_A_3,
    "candlePattern": PONTOS_0_A_3,
    "rsi": PONTOS_0_A_2,
    "macd": PONTOS_0_A_2,
    "bollingerBands": PONTOS_0_A_1,
    "volume": PONTOS_-1_A_2,
    "supportResistance": PONTOS_0_A_2,
    "ema": PONTOS_0_A_1,
    "bonus": PONTOS_EXTRAS,
    "total": SOMA_TOTAL,
    "maxPossible": 18,
    "percentage": PORCENTAGEM
  },
  
  "fibonacci": {
    "swingHigh": "PREÇO",
    "swingLow": "PREÇO",
    "currentLevel": "XX.X%",
    "zone": "zona (ex: 50-61.8% - REVERSÃO IDEAL)",
    "closestLevel": "Nível mais próximo",
    "extensions": {
      "target127": "PREÇO",
      "target161": "PREÇO", 
      "target200": "PREÇO"
    },
    "signal": "CALL ou PUT ou NEUTRO",
    "reasoning": "Por que este sinal Fibonacci"
  },
  
  "candlePattern": {
    "detected": "NOME_DO_PADRÃO ou NENHUM",
    "completion": "XX% (0-100)",
    "type": "REVERSÃO ou CONTINUAÇÃO ou NEUTRO",
    "strength": "FORTE (3pts) ou MODERADO (2pts) ou FRACO (1pt)",
    "signal": "CALL ou PUT ou NEUTRO",
    "description": "Descrição detalhada do padrão"
  },
  
  "indicators": {
    "rsi": {
      "value": "NÚMERO_0_100",
      "zone": "EXTREMA SOBRECOMPRA ou SOBRECOMPRA ou NEUTRO ou SOBREVENDA ou EXTREMA SOBREVENDA",
      "signal": "CALL ou PUT ou NEUTRO",
      "divergence": true/false,
      "points": PONTOS
    },
    "macd": {
      "trend": "ALTA ou BAIXA ou NEUTRO",
      "crossover": "CRUZOU PARA CIMA ou CRUZOU PARA BAIXO ou SEM CRUZAMENTO",
      "histogram": "CRESCENTE ou DECRESCENTE ou ESTÁVEL",
      "signal": "CALL ou PUT ou NEUTRO",
      "divergence": true/false,
      "points": PONTOS
    },
    "bollingerBands": {
      "position": "BANDA SUPERIOR ou BANDA INFERIOR ou MEIO ou PRÓXIMO SUPERIOR ou PRÓXIMO INFERIOR",
      "squeeze": true/false,
      "signal": "CALL ou PUT ou NEUTRO",
      "points": PONTOS
    },
    "ema": {
      "position": "ACIMA TODAS ou ABAIXO TODAS ou ENTRE",
      "crossover": "EMA9 CRUZOU EMA21 PARA CIMA/BAIXO ou SEM CRUZAMENTO",
      "signal": "CALL ou PUT ou NEUTRO",
      "points": PONTOS
    }
  },
  
  "supportResistance": {
    "nearestSupport": "PREÇO",
    "nearestResistance": "PREÇO",
    "pricePosition": "EM_SUPORTE ou EM_RESISTÊNCIA ou MEIO ou PRÓXIMO_SUPORTE ou PRÓXIMO_RESISTÊNCIA",
    "touches": NÚMERO_DE_TOQUES,
    "breakout": "ROMPEU RESISTÊNCIA ou ROMPEU SUPORTE ou SEM ROMPIMENTO",
    "falseBreakout": true/false,
    "points": PONTOS
  },
  
  "volume": {
    "level": "MUITO ALTO ou ALTO ou MÉDIO ou BAIXO",
    "trend": "CRESCENTE ou DECRESCENTE ou ESTÁVEL",
    "confirmation": true/false,
    "divergence": true/false,
    "points": PONTOS,
    "analysis": "Análise detalhada do volume"
  },
  
  "operation1min": {
    "direction": "CALL ou PUT ou AGUARDAR",
    "currentCandleTime": "21:20",
    "entryTime": "21:21:00",
    "expiryTime": "21:21:59",
    "confidence": NÚMERO_0_A_100,
    "confluenceCount": NÚMERO_DE_SINAIS_CONCORDANDO,
    "validationPoints": "XX/18 pontos",
    "projectedMove": "Descrição do movimento esperado",
    "reasoning": "Explicação DETALHADA de TODOS os indicadores que suportam esta decisão",
    "warnings": ["Lista de alertas, se houver"],
    "galeStrategy": {
      "recommended": true/false,
      "maxGales": 0/1/2,
      "galeDirection": "DIRETO (mesma) ou INVERTER ou NÃO FAZER",
      "reasoning": "Por que fazer ou não fazer gale"
    }
  },
  
  "operation5min": {
    "direction": "CALL ou PUT ou AGUARDAR",
    "currentCandleTime": "21:20",
    "entryTime": "21:25:00",
    "expiryTime": "21:29:59",
    "confidence": NÚMERO_0_A_100,
    "confluenceCount": NÚMERO_DE_SINAIS,
    "validationPoints": "XX/18 pontos",
    "projectedMove": "Descrição do movimento",
    "reasoning": "Explicação DETALHADA",
    "warnings": ["Alertas"],
    "galeStrategy": {
      "recommended": true/false,
      "maxGales": 0/1/2,
      "galeDirection": "DIRETO ou INVERTER ou NÃO FAZER",
      "reasoning": "Explicação"
    }
  },
  
  "riskAssessment": {
    "overallRisk": "BAIXO ou MÉDIO ou ALTO",
    "marketCondition": "TENDENCIAL ou LATERAL ou VOLÁTIL",
    "volatility": "BAIXA ou MÉDIA ou ALTA",
    "recommendation": "OPERAR ou OPERAR COM CAUTELA ou NÃO OPERAR"
  },
  
  "economicEvents": {
    "next5min": ["Eventos nos próximos 5min"],
    "next30min": ["Eventos nos próximos 30min"],
    "impact": "ALTO ou MÉDIO ou BAIXO ou NENHUM"
  },
  
  "detailedAnalysis": "ANÁLISE COMPLETA E NARRATIVA explicando CADA indicador, como eles se relacionam, por que a confluência é forte ou fraca, e qual a lógica completa da recomendação. Mínimo 200 palavras."
}

⚠️ CRÍTICO: 
- Responda APENAS em JSON válido
- SEM markdown (\`\`\`), SEM texto fora do JSON
- Seja RIGOROSO na pontuação
- NÃO recomende operação com <12 pontos (70%)
- SEMPRE explique o raciocínio completo`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { 
            role: 'user', 
            content: [
              {
                type: 'text',
                text: `Analise este gráfico com RIGOR ABSOLUTO usando o sistema de 18 pontos.

INSTRUÇÕES CRÍTICAS:
1. Identifique o horário no formato "CURRENT HOUR: DD MMM, YYYY HH:MM:SS AM/PM (UTC-3)"
2. Converta para 24h e calcule próxima vela
3. Aplique TODOS os 8 critérios de validação
4. Calcule pontuação HONESTA (não infle números!)
5. SÓ recomende operação se ≥12 pontos (70%)
6. Explique DETALHADAMENTE cada indicador
7. Seja CRÍTICO - é melhor AGUARDAR do que recomendar operação ruim

FOCO ESPECIAL:
- Volume: OBRIGATÓRIO analisar (crítico!)
- Padrão de vela: SÓ pontue se >80% formado
- Fibonacci: calcule níveis EXATOS
- RSI + MACD: ESSENCIAIS
- Confluência: mínimo 3 sinais concordando

RESPONDA APENAS EM JSON VÁLIDO, sem markdown.`
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageBase64
                }
              }
            ]
          }
        ],
        max_tokens: 4000,
        temperature: 0.2, // Mais determinístico = mais consistente
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Erro na API de IA:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Limite de requisições excedido. Tente novamente em alguns segundos.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Créditos insuficientes. Adicione créditos à sua conta.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: 'Erro ao processar análise' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    console.log('Resposta da IA recebida - validando...');

    const aiContent = data.choices?.[0]?.message?.content;
    
    if (!aiContent) {
      console.error('Resposta vazia da IA');
      return new Response(
        JSON.stringify({ error: 'Resposta inválida da IA' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let analysisResult;
    try {
      let cleanContent = aiContent.trim();
      
      // Remove markdown code blocks
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.slice(7);
      }
      if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.slice(3);
      }
      if (cleanContent.endsWith('```')) {
        cleanContent = cleanContent.slice(0, -3);
      }
      
      analysisResult = JSON.parse(cleanContent.trim());
      
      // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
      // VALIDAÇÃO RIGOROSA PÓS-PROCESSAMENTO
      // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
      
      const totalPoints = analysisResult.validationScore?.total || 0;
      const confidenceThreshold = 70; // 12 pontos de 18 = 70%
      
      console.log(`Pontuação obtida: ${totalPoints}/18 (${Math.round(totalPoints/18*100)}%)`);
      
      // Validação 1min
      if (analysisResult.operation1min) {
        const conf1min = analysisResult.operation1min.confidence || 0;
        
        if (conf1min < confidenceThreshold || totalPoints < 12) {
          console.log(`1min: Confiança insuficiente (${conf1min}% ou ${totalPoints} pontos). Mudando para AGUARDAR.`);
          analysisResult.operation1min.direction = "AGUARDAR";
          analysisResult.operation1min.reasoning = `Confluência insuficiente: ${totalPoints}/18 pontos (${Math.round(totalPoints/18*100)}%). Mínimo requerido: 12 pontos (70%). Aguarde melhor setup com mais indicadores concordando.`;
          analysisResult.operation1min.warnings = [
            ...(analysisResult.operation1min.warnings || []),
            "⚠️ Pontuação abaixo do mínimo recomendado",
            "Aguarde confluência de pelo menos 12 pontos para operar com segurança"
          ];
          analysisResult.operation1min.galeStrategy = {
            recommended: false,
            maxGales: 0,
            galeDirection: "NÃO FAZER",
            reasoning: "Sem confluência suficiente para operação inicial, portanto não fazer gale"
          };
        }
        
        // Validação de padrão incompleto
        if (analysisResult.candlePattern?.completion && 
            parseInt(analysisResult.candlePattern.completion) < 80) {
          console.log(`1min: Padrão de vela incompleto (${analysisResult.candlePattern.completion}%). Reduzindo confiança.`);
          analysisResult.operation1min.warnings = [
            ...(analysisResult.operation1min.warnings || []),
            `⚠️ Padrão de vela apenas ${analysisResult.candlePattern.completion}% formado - aguarde confirmação`
          ];
          // Reduz confiança se padrão não está completo
          if (analysisResult.operation1min.confidence > 75) {
            analysisResult.operation1min.confidence = 75;
          }
        }
        
        // Validação de volume negativo
        if (analysisResult.volume?.points && analysisResult.volume.points < 0) {
          console.log(`1min: Volume negativo detectado. Forte alerta de divergência.`);
          analysisResult.operation1min.direction = "AGUARDAR";
          analysisResult.operation1min.reasoning = "Volume divergente detectado - movimento sem força ou possível reversão iminente. NÃO operar.";
          analysisResult.operation1min.warnings = [
            ...(analysisResult.operation1min.warnings || []),
            "🚨 ALERTA CRÍTICO: Volume divergente - movimento sem sustentação"
          ];
        }
      }
      
      // Validação 5min (ainda mais rigorosa)
      if (analysisResult.operation5min) {
        const conf5min = analysisResult.operation5min.confidence || 0;
        const minConfidence5min = 75; // 5min precisa de 75%+ (13.5 pontos)
        
        if (conf5min < minConfidence5min || totalPoints < 13.5) {
          console.log(`5min: Confiança insuficiente (${conf5min}% ou ${totalPoints} pontos). Mudando para AGUARDAR.`);
          analysisResult.operation5min.direction = "AGUARDAR";
          analysisResult.operation5min.reasoning = `Para operações de 5 minutos, exigimos confiança mínima de 75% (13.5/18 pontos). Atual: ${totalPoints}/18 pontos (${Math.round(totalPoints/18*100)}%). Aguarde setup mais forte.`;
          analysisResult.operation5min.warnings = [
            ...(analysisResult.operation5min.warnings || []),
            "⚠️ 5min requer maior confluência que 1min",
            "Aguarde pontuação mínima de 13.5 pontos"
          ];
          analysisResult.operation5min.galeStrategy = {
            recommended: false,
            maxGales: 0,
            galeDirection: "NÃO FAZER",
            reasoning: "Sem confluência suficiente para 5min"
          };
        }
      }
      
      // Adiciona resumo executivo
      analysisResult.executiveSummary = {
        shouldOperate: analysisResult.operation1min?.direction !== "AGUARDAR" || 
                       analysisResult.operation5min?.direction !== "AGUARDAR",
        bestTimeframe: totalPoints >= 13.5 ? "1min e 5min" : 
                       totalPoints >= 12 ? "1min apenas" : "Aguardar",
        overallQuality: totalPoints >= 15 ? "EXCELENTE" :
                        totalPoints >= 13 ? "BOM" :
                        totalPoints >= 11 ? "REGULAR" :
                        totalPoints >= 9 ? "FRACO" : "MUITO FRACO",
        keyStrengths: [],
        keyWeaknesses: [],
        recommendation: totalPoints >= 12 ? 
          "Setup válido para operação. Respeite gestão de risco." :
          "Aguarde melhor oportunidade com mais confluência."
      };
      
      // Identifica pontos fortes
      if (analysisResult.validationScore?.fibonacci >= 2.5) {
        analysisResult.executiveSummary.keyStrengths.push("Fibonacci em zona ideal");
      }
      if (analysisResult.validationScore?.candlePattern >= 2.5) {
        analysisResult.executiveSummary.keyStrengths.push("Padrão de vela forte");
      }
      if (analysisResult.validationScore?.rsi >= 1.5) {
        analysisResult.executiveSummary.keyStrengths.push("RSI em zona extrema");
      }
      if (analysisResult.validationScore?.volume >= 1.5) {
        analysisResult.executiveSummary.keyStrengths.push("Volume confirma movimento");
      }
      if (analysisResult.validationScore?.supportResistance >= 1.5) {
        analysisResult.executiveSummary.keyStrengths.push("Confluência com S/R");
      }
      
      // Identifica pontos fracos
      if (analysisResult.validationScore?.fibonacci < 1) {
        analysisResult.executiveSummary.keyWeaknesses.push("Fibonacci fora de zona ideal");
      }
      if (analysisResult.validationScore?.candlePattern < 1) {
        analysisResult.executiveSummary.keyWeaknesses.push("Sem padrão de vela forte");
      }
      if (analysisResult.validationScore?.volume < 0.5) {
        analysisResult.executiveSummary.keyWeaknesses.push("Volume insuficiente");
      }
      if (analysisResult.candlePattern?.completion && 
          parseInt(analysisResult.candlePattern.completion) < 80) {
        analysisResult.executiveSummary.keyWeaknesses.push("Vela ainda não completamente formada");
      }
      
      console.log('Análise validada e processada com sucesso');
      console.log(`Qualidade geral: ${analysisResult.executiveSummary.overallQuality}`);
      console.log(`Recomendação: ${analysisResult.executiveSummary.recommendation}`);

    } catch (parseError) {
      console.error('Erro ao parsear JSON da IA:', parseError, 'Conteúdo:', aiContent);
      
      // Fallback estruturado
      analysisResult = {
        pair: "N/D",
        currentTime: "N/D",
        validationScore: {
          total: 0,
          maxPossible: 18,
          percentage: 0
        },
        operation1min: {
          direction: "AGUARDAR",
          confidence: 0,
          confluenceCount: 0,
          validationPoints: "0/18 pontos",
          reasoning: "Erro ao processar análise técnica. Resposta da IA inválida. Tente novamente.",
          warnings: ["🚨 Erro no processamento - não operar"],
          galeStrategy: {
            recommended: false,
            maxGales: 0,
            galeDirection: "NÃO FAZER",
            reasoning: "Análise falhou"
          }
        },
        operation5min: {
          direction: "AGUARDAR",
          confidence: 0,
          confluenceCount: 0,
          validationPoints: "0/18 pontos",
          reasoning: "Erro ao processar análise técnica. Tente novamente.",
          warnings: ["🚨 Erro no processamento - não operar"],
          galeStrategy: {
            recommended: false,
            maxGales: 0,
            galeDirection: "NÃO FAZER",
            reasoning: "Análise falhou"
          }
        },
        executiveSummary: {
          shouldOperate: false,
          bestTimeframe: "Aguardar",
          overallQuality: "ERRO",
          keyStrengths: [],
          keyWeaknesses: ["Falha no processamento da análise"],
          recommendation: "Tente fazer nova análise. Se o erro persistir, verifique a qualidade da imagem."
        },
        riskAssessment: {
          overallRisk: "ALTO",
          recommendation: "NÃO OPERAR"
        },
        detailedAnalysis: `Erro ao processar resposta da IA. Conteúdo retornado: ${aiContent?.substring(0, 500)}...`
      };
    }

    return new Response(
      JSON.stringify(analysisResult),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Erro na função analyze-chart:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Erro desconhecido',
        executiveSummary: {
          shouldOperate: false,
          recommendation: "Erro no servidor. Tente novamente."
        }
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
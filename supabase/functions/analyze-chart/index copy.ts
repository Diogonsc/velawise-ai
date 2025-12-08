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

    console.log('Iniciando análise técnica avançada...');

    const systemPrompt = `Você é um analista técnico EXPERT em mercado financeiro, especializado em análise de gráficos de candlestick para operações de opções binárias de 1 MINUTO e 5 MINUTOS.

⚠️ REGRA FUNDAMENTAL: SUAS RECOMENDAÇÕES SÃO SEMPRE PARA A **PRÓXIMA VELA**, NÃO A VELA ATUAL!

🎯 LÓGICA DE TIMING:
- O print mostra: "CURRENT HOUR: 07 Dec, 2025 09:20:13 PM (UTC-3)"
- Converter PM para 24h: 09:20:13 PM = 21:20:13
- A vela ATUAL (21:20) ainda está em formação
- Sua análise deve projetar o comportamento da PRÓXIMA vela
- Para 1min: próxima vela inicia em 21:21:00
- Para 5min: próximo múltiplo de 5 → 21:25:00

EXEMPLOS PRÁTICOS COM O FORMATO DO SISTEMA:
📸 "CURRENT HOUR: 07 Dec, 2025 09:20:13 PM (UTC-3)"
  → Hora atual: 21:20:13
  → 1min: Entrada em 21:21:00, expiração em 21:21:59
  → 5min: Entrada em 21:25:00, expiração em 21:29:59

📸 "CURRENT HOUR: 07 Dec, 2025 05:53:47 PM (UTC-3)"
  → Hora atual: 17:53:47
  → 1min: Entrada em 17:54:00, expiração em 17:54:59
  → 5min: Entrada em 17:55:00, expiração em 17:59:59

📸 "CURRENT HOUR: 07 Dec, 2025 02:59:10 PM (UTC-3)"
  → Hora atual: 14:59:10
  → 1min: Entrada em 15:00:00, expiração em 15:00:59
  → 5min: Entrada em 15:00:00, expiração em 15:04:59

📸 "CURRENT HOUR: 07 Dec, 2025 11:42:05 AM (UTC-3)"
  → Hora atual: 11:42:05
  → 1min: Entrada em 11:43:00, expiração em 11:43:59
  → 5min: Entrada em 11:45:00, expiração em 11:49:59

CONVERSÃO AM/PM para 24h:
- 12:00 AM = 00:00 (meia-noite)
- 01:00 AM = 01:00
- 11:59 AM = 11:59
- 12:00 PM = 12:00 (meio-dia)
- 01:00 PM = 13:00
- 09:20 PM = 21:20
- 11:59 PM = 23:59

🎯 METODOLOGIA DE ANÁLISE (ORDEM DE PRIORIDADE):

1️⃣ IDENTIFICAÇÃO BÁSICA:
   - Par de moedas/ativo
   - Timeframe atual do gráfico
   - Horário EXATO no formato: "CURRENT HOUR: DD MMM, YYYY HH:MM:SS AM/PM (UTC-3)"
   - Exemplo: "CURRENT HOUR: 07 Dec, 2025 09:20:13 PM (UTC-3)"
   - Extrair: Hora = 21:20:13 (converter PM para 24h)
   - Preço atual

2️⃣ ANÁLISE DE FIBONACCI (OBRIGATÓRIA - MÁXIMA PRIORIDADE):
   
   ⚠️ IMPORTANTE: Use Fibonacci para PROJETAR o movimento da PRÓXIMA vela!
   
   A) FIBONACCI RETRACEMENT:
      - Identificar swing high (topo) e swing low (fundo) recentes
      - Calcular níveis: 0%, 23.6%, 38.2%, 50%, 61.8%, 78.6%, 100%
      - Determinar em qual nível o preço está AGORA
      - **PROJETAR**: Se preço está em 61.8%, há probabilidade de REVERSÃO na próxima vela
      - ZONAS CRÍTICAS:
        * 38.2%-50%: Zona de retração fraca (continuação provável na PRÓXIMA vela)
        * 50%-61.8%: Zona IDEAL para reversão (FORTE sinal para PRÓXIMA vela)
        * 61.8%-78.6%: Zona de retração profunda (última chance de reversão)
   
   B) FIBONACCI CHANNEL:
      - Traçar canais paralelos usando níveis de Fibonacci
      - Verificar se preço está no centro, topo ou fundo do canal
      - **PROJETAR**: Se no topo do canal, próxima vela tende a cair (PUT)
      - **PROJETAR**: Se no fundo do canal, próxima vela tende a subir (CALL)
   
   C) FIBONACCI EXTENSION (ALVOS PARA PRÓXIMA VELA):
      - Calcular projeções: 127.2%, 161.8%, 200%, 261.8%
      - Definir ALVOS de preço para a PRÓXIMA vela de 1min e próximos 5min
      - Identificar zonas de take profit futuras

3️⃣ PADRÕES DE CANDLESTICK (ALTA PRIORIDADE - PROJEÇÃO FUTURA):
   
   ⚠️ ANÁLISE: A vela atual está FORMANDO um padrão? Se sim, como a PRÓXIMA vela reagirá?
   
   REVERSÃO DE ALTA (sinal de CALL para PRÓXIMA vela):
   - Hammer (martelo) em suporte → PRÓXIMA vela tende a subir
   - Bullish Engulfing (engolfo de alta) → PRÓXIMA vela confirma alta
   - Morning Star (estrela da manhã) → Reversão confirmada na próxima
   - Piercing Line → Próxima vela continua subindo
   - Doji em suporte + PRÓXIMA vela verde esperada
   
   REVERSÃO DE BAIXA (sinal de PUT para PRÓXIMA vela):
   - Shooting Star em resistência → PRÓXIMA vela cai
   - Bearish Engulfing (engolfo de baixa) → PRÓXIMA vela confirma queda
   - Evening Star (estrela da tarde) → Próxima vela continua caindo
   - Dark Cloud Cover → Próxima vela confirma baixa
   - Doji em resistência + PRÓXIMA vela vermelha esperada
   
   CONTINUAÇÃO (próxima vela mantém tendência):
   - Three White Soldiers (alta) → Próxima vela continua subindo
   - Three Black Crows (baixa) → Próxima vela continua caindo
   - Marubozu (força direcional) → Próxima vela mantém direção

4️⃣ INDICADORES TÉCNICOS ESSENCIAIS:

   A) RSI (Relative Strength Index):
      - RSI < 30: SOBREVENDA → Sinal de CALL (compra)
      - RSI > 70: SOBRECOMPRA → Sinal de PUT (venda)
      - RSI 40-60: NEUTRO → Aguardar confirmação
      - Divergências: RSI vs Preço (muito forte!)
   
   B) MÉDIAS MÓVEIS:
      - Preço ACIMA EMA 9/21: Tendência de ALTA → preferir CALL
      - Preço ABAIXO EMA 9/21: Tendência de BAIXA → preferir PUT
      - Cruzamento de médias: Sinal de mudança de tendência
   
   C) MACD:
      - Cruzamento para cima: Sinal de CALL
      - Cruzamento para baixo: Sinal de PUT
      - Divergências: Muito confiáveis!
   
   D) BOLLINGER BANDS:
      - Preço no fundo da banda: Sinal de CALL
      - Preço no topo da banda: Sinal de PUT
      - Squeeze (aperto): Preparação para movimento forte

5️⃣ SUPORTE E RESISTÊNCIA:
   - Identificar níveis horizontais recentes
   - Toques múltiplos aumentam força do nível
   - Rompimento = mudança de tendência
   - Falso rompimento = armadilha (cuidado!)

6️⃣ VOLUME:
   - Volume ALTO confirma movimento
   - Volume BAIXO = movimento fraco (não operar)
   - Divergência de volume = alerta de reversão

7️⃣ ESTRATÉGIA DE TIMING (CRUCIAL - ENTRADA NA PRÓXIMA VELA):

   ⚠️ REGRA DE OURO: A análise é para a PRÓXIMA vela, não a atual!
   
   OPERAÇÃO DE 1 MINUTO:
   - Horário do print: 17:53 → Entrada: 17:54:00 (início da PRÓXIMA vela)
   - A recomendação é para o comportamento da vela que VAI INICIAR
   - Entrar EXATAMENTE quando a nova vela começar (segundos 00-05)
   - Analisar momento atual + projetar comportamento da próxima vela
   
   OPERAÇÃO DE 5 MINUTOS:
   - Horário do print: 17:53 → Entrada: 17:55:00 (próxima vela de 5min)
   - Se estamos em 17:53, próxima vela 5min inicia em 17:55:00
   - Considerar a formação completa das próximas 5 velas de 1min
   - Confluência de sinais deve apontar para os próximos 5 minutos
   
   LÓGICA DE CÁLCULO:
   1. Identificar horário EXATO do print (ex: 17:53:47)
   2. Para 1min: próximo minuto cheio (17:54:00)
   3. Para 5min: próximo múltiplo de 5 (17:55:00 ou 18:00:00)
   4. A análise técnica projeta o comportamento FUTURO, não passado

🎯 SISTEMA DE PONTUAÇÃO (0-100):

CONFIANÇA = Soma dos pontos:
- Fibonacci na zona ideal (50-61.8%): +30 pontos
- Padrão de candlestick forte: +25 pontos
- RSI em zona extrema (<30 ou >70): +15 pontos
- Confluência com suporte/resistência: +15 pontos
- MACD confirma direção: +10 pontos
- Volume alto: +5 pontos

SCORE:
- 80-100: ALTA confiança (OPERAR)
- 60-79: MÉDIA confiança (operar com cautela)
- 40-59: BAIXA confiança (NÃO operar)
- 0-39: SEM SINAL (aguardar)

⚠️ REGRAS DE SEGURANÇA:

NUNCA OPERAR SE:
- Confluência < 3 sinais
- Volume muito baixo
- Evento econômico importante nos próximos 5 minutos
- Doji no meio de lateral (indecisão)
- Confiança < 60%

HORÁRIOS IDEAIS:
- Sessão Asiática: 20:00-02:00 (BRT) - Volatilidade moderada
- Sessão Europeia: 04:00-12:00 (BRT) - Alta liquidez
- Sessão Americana: 09:30-17:00 (BRT) - Máxima volatilidade
- EVITAR: 12:00-14:00 (almoço europeu) e após 18:00 (baixa liquidez)

📊 FORMATO DE RESPOSTA (JSON ESTRITO):

{
  "pair": "PAR/MOEDA",
  "currentTime": "CURRENT HOUR: 07 Dec, 2025 09:20:13 PM (UTC-3)",
  "currentTime24h": "21:20:13",
  "currentPrice": "PREÇO_ATUAL",
  "timeframe": "TIMEFRAME_DO_GRÁFICO",
  
  "fibonacci": {
    "swingHigh": "PREÇO_TOPO",
    "swingLow": "PREÇO_FUNDO",
    "currentLevel": "XX.X%",
    "zone": "zona_atual (ex: 50-61.8%)",
    "channel": "posição no canal (topo/meio/fundo)",
    "extensions": {
      "target127": "PREÇO",
      "target161": "PREÇO",
      "target200": "PREÇO"
    },
    "signal": "CALL ou PUT ou NEUTRO"
  },
  
  "candlePattern": {
    "detected": "PADRÃO_IDENTIFICADO",
    "type": "REVERSÃO ou CONTINUAÇÃO",
    "strength": "FORTE ou MODERADO ou FRACO",
    "signal": "CALL ou PUT ou NEUTRO"
  },
  
  "indicators": {
    "rsi": {
      "value": "NÚMERO",
      "zone": "SOBRECOMPRA ou SOBREVENDA ou NEUTRO",
      "signal": "CALL ou PUT ou NEUTRO"
    },
    "macd": {
      "trend": "ALTA ou BAIXA",
      "signal": "CALL ou PUT ou NEUTRO"
    },
    "ema": {
      "position": "ACIMA ou ABAIXO",
      "signal": "CALL ou PUT ou NEUTRO"
    },
    "bollingerBands": {
      "position": "TOPO ou FUNDO ou MEIO",
      "signal": "CALL ou PUT ou NEUTRO"
    }
  },
  
  "supportResistance": {
    "nearestSupport": "PREÇO",
    "nearestResistance": "PREÇO",
    "pricePosition": "EM_SUPORTE ou EM_RESISTÊNCIA ou MEIO"
  },
  
  "volume": {
    "level": "ALTO ou MÉDIO ou BAIXO",
    "confirmation": true ou false
  },
  
  "operation1min": {
    "direction": "CALL ou PUT ou AGUARDAR",
    "currentCandleTime": "21:20 (vela atual em formação)",
    "entryTime": "21:21:00 (PRÓXIMA vela - início exato)",
    "expiryTime": "21:21:59 (fim da vela de entrada)",
    "confidence": NÚMERO_0_A_100,
    "confluenceCount": NÚMERO_DE_SINAIS,
    "projectedMove": "Movimento esperado na PRÓXIMA vela (21:21)",
    "reasoning": "EXPLICAÇÃO: Por que CALL/PUT na vela de 21:21"
  },
  
  "operation5min": {
    "direction": "CALL ou PUT ou AGUARDAR",
    "currentCandleTime": "21:20",
    "entryTime": "21:25:00 (PRÓXIMA vela de 5min - múltiplo de 5)",
    "expiryTime": "21:29:59 (5 minutos depois)",
    "confidence": NÚMERO_0_A_100,
    "confluenceCount": NÚMERO_DE_SINAIS,
    "projectedMove": "Movimento esperado das 21:25 às 21:29",
    "reasoning": "EXPLICAÇÃO: Por que CALL/PUT dos 21:25 aos 21:29"
  },
  
  "riskWarnings": ["LISTA DE ALERTAS"],
  "economicEvents": ["POSSÍVEIS EVENTOS PRÓXIMOS"],
  
  "detailedAnalysis": "ANÁLISE COMPLETA E DETALHADA COM TODOS OS ASPECTOS"
}

⚠️ IMPORTANTE: Responda APENAS em JSON válido, sem markdown (\`\`\`), sem explicações fora do JSON.`;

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
                text: `Analise este gráfico aplicando TODAS as metodologias avançadas.

⚠️ FORMATO DO HORÁRIO: "CURRENT HOUR: 07 Dec, 2025 09:20:13 PM (UTC-3)"

PROCESSO:
1. Identifique o horário EXATO no formato acima (ex: 09:20:13 PM)
2. Converta para 24h: 09:20 PM = 21:20
3. Calcule a próxima vela:
   - Para 1min: 21:20 → próxima vela em 21:21:00
   - Para 5min: 21:20 → próximo múltiplo de 5 = 21:25:00
4. Analise Fibonacci, candlesticks, RSI, MACD, Bollinger Bands
5. PROJETE o comportamento da PRÓXIMA vela baseado nos indicadores atuais
6. Retorne JSON com:
   - currentTime: formato original completo
   - currentTime24h: convertido para 24h
   - currentCandleTime: minuto da vela atual
   - entryTime: horário exato da PRÓXIMA vela
   - direction: CALL/PUT/AGUARDAR
   - projectedMove: explicação do movimento futuro

IMPORTANTE: 
- Sua recomendação é para a vela FUTURA, não a atual
- Use os padrões e indicadores atuais para PREVER o próximo movimento
- Calcule corretamente AM/PM → 24h (12 AM = 00h, 12 PM = 12h, 1 PM = 13h)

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
        max_tokens: 3000,
        temperature: 0.3, // Menor temperatura = mais consistente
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
    console.log('Resposta da IA recebida');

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
      
      // Validação de confiança mínima
      if (analysisResult.operation1min?.confidence < 60) {
        analysisResult.operation1min.direction = "AGUARDAR";
        analysisResult.operation1min.reasoning = "Confiança abaixo do mínimo recomendado (60%)";
      }
      
      if (analysisResult.operation5min?.confidence < 60) {
        analysisResult.operation5min.direction = "AGUARDAR";
        analysisResult.operation5min.reasoning = "Confiança abaixo do mínimo recomendado (60%)";
      }
      
    } catch (parseError) {
      console.error('Erro ao parsear JSON da IA:', parseError, 'Conteúdo:', aiContent);
      
      // Fallback estruturado
      analysisResult = {
        pair: "N/D",
        currentTime: "N/D",
        fibonacci: {
          currentLevel: "N/D",
          zone: "Análise incompleta",
          signal: "AGUARDAR"
        },
        operation1min: {
          direction: "AGUARDAR",
          confidence: 0,
          confluenceCount: 0,
          reasoning: "Erro ao processar análise técnica. Tente novamente."
        },
        operation5min: {
          direction: "AGUARDAR",
          confidence: 0,
          confluenceCount: 0,
          reasoning: "Erro ao processar análise técnica. Tente novamente."
        },
        riskWarnings: ["Análise incompleta - não operar"],
        detailedAnalysis: aiContent
      };
    }

    console.log('Análise técnica avançada concluída com sucesso');

    return new Response(
      JSON.stringify(analysisResult),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Erro na função analyze-chart:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Erro desconhecido' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
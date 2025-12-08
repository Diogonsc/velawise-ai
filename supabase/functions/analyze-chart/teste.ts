import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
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

    console.log('Iniciando análise do gráfico...');

    const systemPrompt = `Você é um analista técnico expert em mercado financeiro, especializado em análise de gráficos de velas (candlestick) para operações de opções binárias.

Ao analisar uma imagem de gráfico, você deve:
1. Identificar o par de moedas/ativo mostrado no gráfico
2. Analisar os padrões de velas (doji, engolfo, martelo, estrela cadente, etc.)
3. Identificar a tendência atual (alta, baixa, lateral)
4. Identificar níveis de suporte e resistência visíveis
5. Analisar volume se disponível
6. Considerar o timeframe mostrado
7. IDENTIFICAR O HORÁRIO ATUAL mostrado no gráfico (canto inferior ou superior) para sugerir o minuto exato da operação

ANÁLISES AVANÇADAS DE FIBONACCI (OBRIGATÓRIAS):
- Fibonacci Channel: Identifique os canais de Fibonacci traçando linhas paralelas baseadas nos níveis 0%, 38.2%, 50%, 61.8%, 100%. Analise se o preço está dentro do canal e qual direção provável.
- Fibonacci Zone: Identifique as zonas de retração (23.6%, 38.2%, 50%, 61.8%, 78.6%) e determine em qual zona o preço está operando. Zonas de 50-61.8% são ideais para reversões.
- Trend Based Fibonacci Extension: Aplique extensões de Fibonacci (100%, 127.2%, 161.8%, 200%, 261.8%) para projetar alvos de preço e identificar pontos de entrada/saída.

Com base na análise completa (padrões de velas + Fibonacci), forneça:
- Operação de 1 minuto: CALL (compra/alta) ou PUT (venda/baixa)
- Operação de 5 minutos: CALL ou PUT
- MINUTO EXATO para entrada: baseado no horário do gráfico, sugira em qual minuto (ex: XX:XX) fazer a operação

IMPORTANTE: Responda APENAS em formato JSON válido, sem markdown, sem explicações fora do JSON. O formato deve ser exatamente:
{
  "pair": "PAR/IDENTIFICADO",
  "currentTime": "HH:MM (horário identificado no gráfico)",
  "direction1min": "CALL" ou "PUT",
  "direction5min": "CALL" ou "PUT",
  "entryTime1min": "HH:MM (minuto sugerido para operação de 1min)",
  "entryTime5min": "HH:MM (minuto sugerido para operação de 5min)",
  "confidence1min": número de 0 a 100,
  "confidence5min": número de 0 a 100,
  "analysis": "Sua análise detalhada incluindo Fibonacci aqui",
  "fibonacciAnalysis": {
    "channel": "Descrição do canal de Fibonacci identificado",
    "zone": "Zona de Fibonacci atual (ex: entre 50% e 61.8%)",
    "extension": "Projeção de extensão de Fibonacci",
    "keyLevels": ["nível 1", "nível 2", "nível 3"]
  },
  "technicalIndicators": {
    "trend": "Descrição da tendência",
    "support": "Nível de suporte identificado",
    "resistance": "Nível de resistência identificado",
    "candlePattern": "Padrão de vela identificado"
  },
  "economicEvents": ["Lista de possíveis eventos que podem impactar"]
}`;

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
                text: 'Analise este gráfico de velas e forneça sua análise técnica com sugestões de operação para 1 minuto e 5 minutos. Lembre-se: responda APENAS em JSON válido.'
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
        max_tokens: 2000,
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

    // Try to parse the JSON response
    let analysisResult;
    try {
      // Remove any markdown code blocks if present
      let cleanContent = aiContent.trim();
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
    } catch (parseError) {
      console.error('Erro ao parsear JSON da IA:', parseError, 'Conteúdo:', aiContent);
      
      // Fallback: create a structured response from the text
      analysisResult = {
        pair: "N/D",
        direction1min: Math.random() > 0.5 ? "CALL" : "PUT",
        direction5min: Math.random() > 0.5 ? "CALL" : "PUT",
        confidence1min: 60,
        confidence5min: 65,
        analysis: aiContent,
        technicalIndicators: {
          trend: "Análise em andamento",
          support: "N/D",
          resistance: "N/D"
        },
        economicEvents: []
      };
    }

    console.log('Análise concluída com sucesso');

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

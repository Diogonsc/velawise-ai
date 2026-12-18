import { TrendingUp, TrendingDown, Clock, AlertTriangle, CheckCircle2, BarChart2, Target, Timer, X, RotateCcw, Info, Award, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface AnalysisResultProps {
  result: {
    pair: string;
    currentTime?: string;
    currentTime24h?: string;
    currentPrice?: string;
    direction1min: "CALL" | "PUT" | "AGUARDAR";
    direction5min: "CALL" | "PUT" | "AGUARDAR";
    entryTime1min?: string;
    entryTime5min?: string;
    confidence1min: number;
    confidence5min: number;
    analysis: string;
    detailedAnalysis?: string;
    economicEvents?: string[] | {
      next5min?: string[];
      next30min?: string[];
      impact?: string;
    };
    technicalIndicators?: {
      trend: string;
      support: string;
      resistance: string;
      candlePattern?: string;
    };
    validationScore?: {
      fibonacci?: number;
      candlePattern?: number;
      rsi?: number;
      macd?: number;
      bollingerBands?: number;
      volume?: number;
      supportResistance?: number;
      ema?: number;
      bonus?: number;
      momentum?: number;
      total?: number;
      maxPossible?: number;
      percentage?: number;
    };
    executiveSummary?: {
      shouldOperate?: boolean;
      bestTimeframe?: string;
      overallQuality?: string;
      keyStrengths?: string[];
      keyWeaknesses?: string[];
      recommendation?: string;
    };
    context?: {
      higherTimeframeTrend?: string;
      marketRegime?: string;
      volatility?: string;
      session?: string;
      liquidity?: string;
      newsProximity?: string;
      newsDetail?: string;
      contextVerdict?: string;
      contextReason?: string;
    };
    operation1min?: {
      direction: "CALL" | "PUT" | "AGUARDAR";
      warnings?: string[];
    };
    operation5min?: {
      direction: "CALL" | "PUT" | "AGUARDAR";
      warnings?: string[];
    };
  } | null;
  isLoading: boolean;
  onClear?: () => void;
}

export function AnalysisResult({ result, isLoading, onClear }: AnalysisResultProps) {
  if (isLoading) {
    return (
      <div className="gradient-border rounded-xl p-6 animate-fade-in">
        <div className="flex flex-col items-center justify-center py-8">
          <div className="w-16 h-16 rounded-full border-4 border-primary/30 border-t-primary animate-spin mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">Analisando Gráfico...</h3>
          <p className="text-sm text-muted-foreground text-center">
            A IA está aplicando Fibonacci e analisando padrões de velas
          </p>
        </div>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="space-y-4 animate-fade-in-up">
      {/* Header com Par e Horário */}
      <div className="gradient-border rounded-xl p-4 glow-primary-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <BarChart2 className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Par Identificado</p>
              <h2 className="text-2xl font-bold text-foreground">{result.pair}</h2>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              {result.currentTime && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">{result.currentTime}</span>
                </div>
              )}
              <CheckCircle2 className="w-8 h-8 text-primary mt-1" />
            </div>
            {onClear && (
              <Button
                onClick={onClear}
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-foreground hover:bg-destructive/10"
                title="Limpar análise"
              >
                <X className="w-5 h-5" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Executive Summary */}
      {result.executiveSummary && (
        <div className="gradient-border rounded-xl p-4 bg-primary/5">
          <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
            <Award className="w-5 h-5 text-primary" />
            Resumo Executivo
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <Shield className={cn(
                "w-5 h-5",
                result.executiveSummary.shouldOperate ? "text-success" : "text-warning"
              )} />
              <div>
                <span className="text-muted-foreground">Qualidade: </span>
                <span className={cn(
                  "font-semibold",
                  result.executiveSummary.overallQuality === "EXCELENTE" ? "text-success" :
                  result.executiveSummary.overallQuality === "BOM" ? "text-primary" :
                  "text-warning"
                )}>
                  {result.executiveSummary.overallQuality}
                </span>
              </div>
            </div>
            {result.executiveSummary.recommendation && (
              <p className="text-muted-foreground">{result.executiveSummary.recommendation}</p>
            )}
            {result.executiveSummary.keyStrengths && result.executiveSummary.keyStrengths.length > 0 && (
              <div>
                <span className="text-muted-foreground block mb-1">Pontos Fortes:</span>
                <div className="flex flex-wrap gap-2">
                  {result.executiveSummary.keyStrengths.map((strength, index) => (
                    <span key={index} className="px-2 py-1 rounded-md bg-success/10 text-success text-xs">
                      ✓ {strength}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {result.executiveSummary.keyWeaknesses && result.executiveSummary.keyWeaknesses.length > 0 && (
              <div>
                <span className="text-muted-foreground block mb-1">Pontos de Atenção:</span>
                <div className="flex flex-wrap gap-2">
                  {result.executiveSummary.keyWeaknesses.map((weakness, index) => (
                    <span key={index} className="px-2 py-1 rounded-md bg-warning/10 text-warning text-xs">
                      ⚠ {weakness}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Validation Score */}
      {result.validationScore && (
        <div className="gradient-border rounded-xl p-4">
          <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-primary" />
            Pontuação de Validação
          </h3>
          <div className="space-y-2 text-sm">
            {result.validationScore.total !== undefined && (
              <div className="mb-3">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-muted-foreground">Pontuação Total</span>
                  <span className={cn(
                    "font-bold text-lg",
                    result.validationScore.total >= 12 ? "text-success" :
                    result.validationScore.total >= 9.5 ? "text-primary" :
                    "text-warning"
                  )}>
                    {result.validationScore.total}/{result.validationScore.maxPossible || 14}
                    ({result.validationScore.percentage?.toFixed(0) || Math.round((result.validationScore.total / (result.validationScore.maxPossible || 14)) * 100)}%)
                  </span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      result.validationScore.total >= 12 ? "bg-success" :
                      result.validationScore.total >= 9.5 ? "bg-primary" :
                      "bg-warning"
                    )}
                    style={{ width: `${(result.validationScore.total / (result.validationScore.maxPossible || 14)) * 100}%` }}
                  />
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2 text-xs">
              {result.validationScore.fibonacci !== undefined && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Fibonacci:</span>
                  <span className="font-medium">{result.validationScore.fibonacci.toFixed(1)}/3</span>
                </div>
              )}
              {result.validationScore.candlePattern !== undefined && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Padrão Vela:</span>
                  <span className="font-medium">{result.validationScore.candlePattern.toFixed(1)}/3</span>
                </div>
              )}
              {result.validationScore.rsi !== undefined && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">RSI:</span>
                  <span className="font-medium">{result.validationScore.rsi.toFixed(1)}/2</span>
                </div>
              )}
              {result.validationScore.macd !== undefined && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">MACD:</span>
                  <span className="font-medium">{result.validationScore.macd.toFixed(1)}/2</span>
                </div>
              )}
              {result.validationScore.volume !== undefined && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Volume:</span>
                  <span className={cn(
                    "font-medium",
                    result.validationScore.volume < 0 ? "text-destructive" : ""
                  )}>
                    {result.validationScore.volume.toFixed(1)}/2
                  </span>
                </div>
              )}
              {result.validationScore.supportResistance !== undefined && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">S/R:</span>
                  <span className="font-medium">{result.validationScore.supportResistance.toFixed(1)}/2</span>
                </div>
              )}
              {result.validationScore.momentum !== undefined && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Momentum (bloco):</span>
                  <span className="font-medium">{result.validationScore.momentum.toFixed(1)}/4</span>
                </div>
              )}
              {result.validationScore.bollingerBands !== undefined && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Bollinger:</span>
                  <span className="font-medium">{result.validationScore.bollingerBands.toFixed(1)}/1</span>
                </div>
              )}
              {result.validationScore.ema !== undefined && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">EMA 9/21/50:</span>
                  <span className="font-medium">{result.validationScore.ema.toFixed(1)}/1</span>
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              RSI, MACD, Bollinger e EMA medem quase a mesma coisa: entram
              juntos no bloco Momentum, com teto de 4, para o mesmo sinal
              não contar quatro vezes. Mínimo: 9,5/14 (1min) e 10,5/14 (5min).
            </p>
          </div>
        </div>
      )}

      {/* Contexto antes do sinal */}
      {result.context && (
        <div className="gradient-border rounded-xl p-4">
          <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            Contexto de mercado
          </h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Tendência maior:</span>
              <span className="font-medium">{result.context.higherTimeframeTrend ?? "DESCONHECIDA"}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Regime:</span>
              <span className="font-medium">{result.context.marketRegime ?? "DESCONHECIDO"}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Volatilidade:</span>
              <span className="font-medium">{result.context.volatility ?? "DESCONHECIDA"}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Liquidez:</span>
              <span className="font-medium">{result.context.liquidity ?? "DESCONHECIDA"}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Sessão:</span>
              <span className="font-medium">{result.context.session || "não identificada"}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Notícias:</span>
              <span className="font-medium">{result.context.newsProximity ?? "DESCONHECIDA"}</span>
            </div>
          </div>
          <p className={cn(
            "mt-3 text-sm font-medium",
            result.context.contextVerdict === "AGUARDAR" ? "text-warning" : "text-success",
          )}>
            {result.context.contextVerdict === "AGUARDAR"
              ? "Contexto desfavorável: AGUARDAR independente da pontuação."
              : "Contexto favorável para avaliar o sinal."}
            {result.context.contextReason ? ` ${result.context.contextReason}` : ""}
          </p>
        </div>
      )}

      {/* Sugestões de Operação */}
      <div className="grid grid-cols-2 gap-3">
        {/* 1 Minuto */}
        <div className={cn(
          "rounded-xl p-4 border-2 transition-all",
          result.direction1min === "CALL" 
            ? "bg-success/10 border-success" 
            : result.direction1min === "PUT"
            ? "bg-destructive/10 border-destructive"
            : "bg-warning/10 border-warning"
        )}>
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">1 Minuto</span>
          </div>
          <div className="flex items-center gap-2">
            {result.direction1min === "CALL" ? (
              <TrendingUp className="w-6 h-6 text-success" />
            ) : result.direction1min === "PUT" ? (
              <TrendingDown className="w-6 h-6 text-destructive" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-warning" />
            )}
            <span className={cn(
              "text-2xl font-bold",
              result.direction1min === "CALL" ? "text-success" : 
              result.direction1min === "PUT" ? "text-destructive" :
              "text-warning"
            )}>
              {result.direction1min}
            </span>
          </div>
          {result.entryTime1min && (
            <div className="mt-2 flex items-center gap-1 text-xs">
              <Timer className="w-3 h-3 text-primary" />
              <span className="text-muted-foreground">Entrada:</span>
              <span className="text-primary font-semibold">{result.entryTime1min}</span>
            </div>
          )}
          <div className="mt-2">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">Confiança</span>
              <span className={cn(
                result.direction1min === "CALL" ? "text-success" : 
                result.direction1min === "PUT" ? "text-destructive" :
                "text-warning"
              )}>
                {result.confidence1min}%
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  result.direction1min === "CALL" ? "bg-success" : 
                  result.direction1min === "PUT" ? "bg-destructive" :
                  "bg-warning"
                )}
                style={{ width: `${result.confidence1min}%` }}
              />
            </div>
          </div>
          {result.operation1min?.warnings && result.operation1min.warnings.length > 0 && (
            <div className="mt-2 space-y-1">
              {result.operation1min.warnings.slice(0, 2).map((warning, idx) => (
                <div key={idx} className="text-xs text-warning flex items-start gap-1">
                  <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />
                  <span>{warning}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 5 Minutos */}
        <div className={cn(
          "rounded-xl p-4 border-2 transition-all",
          result.direction5min === "CALL" 
            ? "bg-success/10 border-success" 
            : result.direction5min === "PUT"
            ? "bg-destructive/10 border-destructive"
            : "bg-warning/10 border-warning"
        )}>
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">5 Minutos</span>
          </div>
          <div className="flex items-center gap-2">
            {result.direction5min === "CALL" ? (
              <TrendingUp className="w-6 h-6 text-success" />
            ) : result.direction5min === "PUT" ? (
              <TrendingDown className="w-6 h-6 text-destructive" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-warning" />
            )}
            <span className={cn(
              "text-2xl font-bold",
              result.direction5min === "CALL" ? "text-success" : 
              result.direction5min === "PUT" ? "text-destructive" :
              "text-warning"
            )}>
              {result.direction5min}
            </span>
          </div>
          {result.entryTime5min && (
            <div className="mt-2 flex items-center gap-1 text-xs">
              <Timer className="w-3 h-3 text-primary" />
              <span className="text-muted-foreground">Entrada:</span>
              <span className="text-primary font-semibold">{result.entryTime5min}</span>
            </div>
          )}
          <div className="mt-2">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">Confiança</span>
              <span className={cn(
                result.direction5min === "CALL" ? "text-success" : 
                result.direction5min === "PUT" ? "text-destructive" :
                "text-warning"
              )}>
                {result.confidence5min}%
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  result.direction5min === "CALL" ? "bg-success" : 
                  result.direction5min === "PUT" ? "bg-destructive" :
                  "bg-warning"
                )}
                style={{ width: `${result.confidence5min}%` }}
              />
            </div>
          </div>
          {result.operation5min?.warnings && result.operation5min.warnings.length > 0 && (
            <div className="mt-2 space-y-1">
              {result.operation5min.warnings.slice(0, 2).map((warning, idx) => (
                <div key={idx} className="text-xs text-warning flex items-start gap-1">
                  <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />
                  <span>{warning}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Análise Técnica */}
      {result.technicalIndicators && (
        <div className="gradient-border rounded-xl p-4">
          <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-primary" />
            Análise Técnica
          </h3>
          <div className="space-y-2 text-sm">
            {result.technicalIndicators.trend && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tendência:</span>
                <span className="text-foreground font-medium">{result.technicalIndicators.trend}</span>
              </div>
            )}
            {result.technicalIndicators.support && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Suporte:</span>
                <span className="text-foreground font-medium">{result.technicalIndicators.support}</span>
              </div>
            )}
            {result.technicalIndicators.resistance && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Resistência:</span>
                <span className="text-foreground font-medium">{result.technicalIndicators.resistance}</span>
              </div>
            )}
            {result.technicalIndicators.candlePattern && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Padrão de Vela:</span>
                <span className="text-primary font-medium">{result.technicalIndicators.candlePattern}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Análise da IA */}
      <div className="gradient-border rounded-xl p-4">
        <h3 className="font-semibold text-foreground mb-3">Análise Completa da IA</h3>
        <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
          {result.detailedAnalysis || result.analysis}
        </p>
      </div>

      {/* Eventos Econômicos */}
      {result.economicEvents && (
        <div className="gradient-border rounded-xl p-4">
          <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-warning" />
            Eventos Econômicos
          </h3>
          {Array.isArray(result.economicEvents) ? (
            result.economicEvents.length > 0 ? (
              <ul className="space-y-2">
                {result.economicEvents.map((event, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-warning mt-2 shrink-0" />
                    <span className="text-muted-foreground">{event}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Nenhum evento econômico relevante nos próximos minutos.</p>
            )
          ) : (
            <div className="space-y-3 text-sm">
              {result.economicEvents.next5min && result.economicEvents.next5min.length > 0 && (
                <div>
                  <span className="text-muted-foreground block mb-2">Próximos 5 minutos:</span>
                  <ul className="space-y-1">
                    {result.economicEvents.next5min.map((event, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-warning mt-2 shrink-0" />
                        <span className="text-muted-foreground">{event}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {result.economicEvents.next30min && result.economicEvents.next30min.length > 0 && (
                <div>
                  <span className="text-muted-foreground block mb-2">Próximos 30 minutos:</span>
                  <ul className="space-y-1">
                    {result.economicEvents.next30min.map((event, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-warning mt-2 shrink-0" />
                        <span className="text-muted-foreground">{event}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {result.economicEvents.impact && (
                <div className="mt-2">
                  <span className="text-muted-foreground">Impacto: </span>
                  <span className={cn(
                    "font-semibold",
                    result.economicEvents.impact === "ALTO" ? "text-destructive" :
                    result.economicEvents.impact === "MÉDIO" ? "text-warning" :
                    "text-muted-foreground"
                  )}>
                    {result.economicEvents.impact}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

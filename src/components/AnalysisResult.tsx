import { TrendingUp, TrendingDown, Clock, AlertTriangle, CheckCircle2, BarChart2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnalysisResultProps {
  result: {
    pair: string;
    direction1min: "CALL" | "PUT";
    direction5min: "CALL" | "PUT";
    confidence1min: number;
    confidence5min: number;
    analysis: string;
    economicEvents: string[];
    technicalIndicators: {
      trend: string;
      support: string;
      resistance: string;
    };
  } | null;
  isLoading: boolean;
}

export function AnalysisResult({ result, isLoading }: AnalysisResultProps) {
  if (isLoading) {
    return (
      <div className="gradient-border rounded-xl p-6 animate-fade-in">
        <div className="flex flex-col items-center justify-center py-8">
          <div className="w-16 h-16 rounded-full border-4 border-primary/30 border-t-primary animate-spin mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">Analisando Gráfico...</h3>
          <p className="text-sm text-muted-foreground text-center">
            A IA está processando sua imagem e consultando o calendário econômico
          </p>
        </div>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="space-y-4 animate-fade-in-up">
      {/* Header com Par */}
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
          <CheckCircle2 className="w-8 h-8 text-primary" />
        </div>
      </div>

      {/* Sugestões de Operação */}
      <div className="grid grid-cols-2 gap-3">
        {/* 1 Minuto */}
        <div className={cn(
          "rounded-xl p-4 border-2 transition-all",
          result.direction1min === "CALL" 
            ? "bg-success/10 border-success" 
            : "bg-destructive/10 border-destructive"
        )}>
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">1 Minuto</span>
          </div>
          <div className="flex items-center gap-2">
            {result.direction1min === "CALL" ? (
              <TrendingUp className="w-6 h-6 text-success" />
            ) : (
              <TrendingDown className="w-6 h-6 text-destructive" />
            )}
            <span className={cn(
              "text-2xl font-bold",
              result.direction1min === "CALL" ? "text-success" : "text-destructive"
            )}>
              {result.direction1min}
            </span>
          </div>
          <div className="mt-2">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">Confiança</span>
              <span className={result.direction1min === "CALL" ? "text-success" : "text-destructive"}>
                {result.confidence1min}%
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  result.direction1min === "CALL" ? "bg-success" : "bg-destructive"
                )}
                style={{ width: `${result.confidence1min}%` }}
              />
            </div>
          </div>
        </div>

        {/* 5 Minutos */}
        <div className={cn(
          "rounded-xl p-4 border-2 transition-all",
          result.direction5min === "CALL" 
            ? "bg-success/10 border-success" 
            : "bg-destructive/10 border-destructive"
        )}>
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">5 Minutos</span>
          </div>
          <div className="flex items-center gap-2">
            {result.direction5min === "CALL" ? (
              <TrendingUp className="w-6 h-6 text-success" />
            ) : (
              <TrendingDown className="w-6 h-6 text-destructive" />
            )}
            <span className={cn(
              "text-2xl font-bold",
              result.direction5min === "CALL" ? "text-success" : "text-destructive"
            )}>
              {result.direction5min}
            </span>
          </div>
          <div className="mt-2">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">Confiança</span>
              <span className={result.direction5min === "CALL" ? "text-success" : "text-destructive"}>
                {result.confidence5min}%
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  result.direction5min === "CALL" ? "bg-success" : "bg-destructive"
                )}
                style={{ width: `${result.confidence5min}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Análise Técnica */}
      <div className="gradient-border rounded-xl p-4">
        <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-primary" />
          Análise Técnica
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tendência:</span>
            <span className="text-foreground font-medium">{result.technicalIndicators.trend}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Suporte:</span>
            <span className="text-foreground font-medium">{result.technicalIndicators.support}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Resistência:</span>
            <span className="text-foreground font-medium">{result.technicalIndicators.resistance}</span>
          </div>
        </div>
      </div>

      {/* Análise da IA */}
      <div className="gradient-border rounded-xl p-4">
        <h3 className="font-semibold text-foreground mb-3">Análise da IA</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {result.analysis}
        </p>
      </div>

      {/* Eventos Econômicos */}
      {result.economicEvents.length > 0 && (
        <div className="gradient-border rounded-xl p-4">
          <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-warning" />
            Eventos Econômicos
          </h3>
          <ul className="space-y-2">
            {result.economicEvents.map((event, index) => (
              <li key={index} className="flex items-start gap-2 text-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-warning mt-2 flex-shrink-0" />
                <span className="text-muted-foreground">{event}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

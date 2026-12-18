import { useState } from "react";
import { RotateCcw, Scan, Zap } from "lucide-react";
import { Header } from "@/components/Header";
import { ImageUpload } from "@/components/ImageUpload";
import { AnalysisResult } from "@/components/AnalysisResult";
import { RiskPanel } from "@/components/RiskPanel";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface AnalysisResultData {
  pair: string;
  currentTime?: string;
  currentTime24h?: string;
  currentPrice?: string;
  timeframe?: string;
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
    currentCandleTime?: string;
    entryTime?: string;
    expiryTime?: string;
    confidence?: number;
    confluenceCount?: number;
    validationPoints?: string;
    projectedMove?: string;
    reasoning?: string;
    warnings?: string[];
  };
  operation5min?: {
    direction: "CALL" | "PUT" | "AGUARDAR";
    currentCandleTime?: string;
    entryTime?: string;
    expiryTime?: string;
    confidence?: number;
    confluenceCount?: number;
    validationPoints?: string;
    projectedMove?: string;
    reasoning?: string;
    warnings?: string[];
  };
}

const Index = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResultData | null>(null);
  const { toast } = useToast();

  const handleImageSelect = (file: File, preview: string) => {
    setSelectedFile(file);
    setSelectedImage(preview);
    setAnalysisResult(null);
  };

  const handleClearImage = () => {
    setSelectedImage(null);
    setSelectedFile(null);
    setAnalysisResult(null);
  };

  const handleClearAnalysis = () => {
    setAnalysisResult(null);
    setSelectedImage(null);
    setSelectedFile(null);
  };

  const handleAnalyze = async () => {
    if (!selectedImage) {
      toast({
        title: "Selecione uma imagem",
        description: "Por favor, envie o print do gráfico para análise.",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-chart', {
        body: { imageBase64: selectedImage }
      });

      if (error) {
        console.error('Erro na análise:', error);
        throw new Error(error.message || 'Erro ao analisar gráfico');
      }

      if (data.error) {
        throw new Error(data.error);
      }

      // Mapeia a nova estrutura da API para o formato esperado pelo componente
      const result: AnalysisResultData = {
        pair: data.pair || "N/D",
        currentTime: data.currentTime,
        currentTime24h: data.currentTime24h,
        currentPrice: data.currentPrice,
        timeframe: data.timeframe,
        // Mapeia operation1min para direction1min (compatibilidade)
        direction1min: data.operation1min?.direction || data.direction1min || "AGUARDAR",
        // Mapeia operation5min para direction5min (compatibilidade)
        direction5min: data.operation5min?.direction || data.direction5min || "AGUARDAR",
        entryTime1min: data.operation1min?.entryTime,
        entryTime5min: data.operation5min?.entryTime,
        confidence1min: data.operation1min?.confidence || data.confidence1min || 0,
        confidence5min: data.operation5min?.confidence || data.confidence5min || 0,
        analysis: data.detailedAnalysis || data.analysis || "Análise não disponível",
        detailedAnalysis: data.detailedAnalysis,
        economicEvents: data.economicEvents || [],
        technicalIndicators: data.technicalIndicators || {
          trend: "N/D",
          support: data.supportResistance?.nearestSupport?.toString() || "N/D",
          resistance: data.supportResistance?.nearestResistance?.toString() || "N/D",
          candlePattern: data.candlePattern?.detected
        },
        validationScore: data.validationScore,
        context: data.context,
        executiveSummary: data.executiveSummary,
        operation1min: data.operation1min,
        operation5min: data.operation5min
      };

      setAnalysisResult(result);

      const direction1minDisplay = result.direction1min === "AGUARDAR" ? "AGUARDAR" : result.direction1min;
      const direction5minDisplay = result.direction5min === "AGUARDAR" ? "AGUARDAR" : result.direction5min;
      
      toast({
        title: "Análise concluída!",
        description: `Análise para ${result.pair}: ${direction1minDisplay} (1min - ${result.confidence1min}%) / ${direction5minDisplay} (5min - ${result.confidence5min}%)${data.saved ? " · salva no histórico" : " · NÃO salva no histórico"}`,
      });
    } catch (error) {
      console.error('Erro:', error);
      toast({
        title: "Erro na análise",
        description: error instanceof Error ? error.message : "Não foi possível analisar o gráfico. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background grid-background">
      <Header />
      
      <main className="container mx-auto px-4 pt-24 pb-8 max-w-7xl">
        {analysisResult || isAnalyzing ? (
          /* Layout em duas colunas quando há análise */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Coluna Esquerda: Upload e Botão */}
            <div className="space-y-4">
              <RiskPanel />
              <ImageUpload 
                onImageSelect={handleImageSelect}
                selectedImage={selectedImage}
                onClear={handleClearImage}
              />

              {/* Analyze Button */}
              <Button 
                onClick={handleAnalyze}
                disabled={!selectedImage || isAnalyzing}
                variant={selectedImage ? "glow" : "secondary"}
                size="xl"
                className="w-full"
              >
                <Scan className="w-5 h-5" />
                {isAnalyzing ? "Analisando..." : "Analisar Agora"}
              </Button>

              {/* Botão para Limpar Análise */}
              {analysisResult && (
                <Button
                  onClick={handleClearAnalysis}
                  variant="outline"
                  size="lg"
                  className="w-full"
                >
                  <RotateCcw className="w-5 h-5" />
                  Limpar Análise e Fazer Nova Análise
                </Button>
              )}
            </div>

            {/* Coluna Direita: Resultados da Análise */}
            <div className="space-y-4">
              <AnalysisResult 
                result={analysisResult} 
                isLoading={isAnalyzing} 
                onClear={handleClearAnalysis}
              />
            </div>
          </div>
        ) : (
          /* Layout vertical quando não há análise */
          <div className="max-w-lg mx-auto space-y-4">
            <RiskPanel />
            {/* Upload Section */}
            <ImageUpload 
              onImageSelect={handleImageSelect}
              selectedImage={selectedImage}
              onClear={handleClearImage}
            />

            {/* Analyze Button */}
            <Button 
              onClick={handleAnalyze}
              disabled={!selectedImage || isAnalyzing}
              variant={selectedImage ? "glow" : "secondary"}
              size="xl"
              className="w-full"
            >
              <Scan className="w-5 h-5" />
              {isAnalyzing ? "Analisando..." : "Analisar Agora"}
            </Button>

            {!selectedImage && (
              <p className="text-center text-sm text-muted-foreground">
                Selecione uma imagem primeiro
              </p>
            )}

            {/* Stats */}
            <div className="pt-4 animate-fade-in">
            </div>

            {/* CTA Card */}
            <div className="gradient-border rounded-xl p-4 flex items-center gap-4 animate-slide-up">
              <div className="w-12 h-12 rounded-full bg-warning/20 flex items-center justify-center shrink-0">
                <Zap className="w-6 h-6 text-warning" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground">Análise com IA</h3>
                <p className="text-sm text-muted-foreground">
                  Nossa IA analisa gráficos e identifica padrões em tempo real
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;

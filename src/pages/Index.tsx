import { useState } from "react";
import { Scan, Zap } from "lucide-react";
import { Header } from "@/components/Header";
import { ImageUpload } from "@/components/ImageUpload";
import { StatsCards } from "@/components/StatsCards";
import { AnalysisResult } from "@/components/AnalysisResult";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface AnalysisResultData {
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

    // Simulação de análise - em produção, isso chamará a API de IA
    setTimeout(() => {
      const mockResult: AnalysisResultData = {
        pair: "EUR/USD",
        direction1min: Math.random() > 0.5 ? "CALL" : "PUT",
        direction5min: Math.random() > 0.5 ? "CALL" : "PUT",
        confidence1min: Math.floor(Math.random() * 30) + 65,
        confidence5min: Math.floor(Math.random() * 25) + 70,
        analysis: "Baseado na análise do padrão de velas e nos indicadores técnicos identificados, observa-se uma formação de reversão com volume crescente. O movimento atual sugere uma correção de curto prazo após o impulso de alta anterior. Recomenda-se aguardar a confirmação do padrão antes de entrar na operação.",
        economicEvents: [
          "14:30 - USD - Pedidos de Bens Duráveis (Alto impacto)",
          "15:00 - EUR - Discurso do BCE (Médio impacto)",
        ],
        technicalIndicators: {
          trend: "Baixa de curto prazo",
          support: "1.0850",
          resistance: "1.0920",
        },
      };

      setAnalysisResult(mockResult);
      setIsAnalyzing(false);

      toast({
        title: "Análise concluída!",
        description: `Sugestão para ${mockResult.pair}: ${mockResult.direction1min} (1min) / ${mockResult.direction5min} (5min)`,
      });
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-background grid-background">
      <Header />
      
      <main className="container mx-auto px-4 pt-24 pb-8 max-w-lg">
        <div className="space-y-4">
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

          {/* Analysis Result */}
          <AnalysisResult result={analysisResult} isLoading={isAnalyzing} />

          {/* Stats */}
          {!analysisResult && !isAnalyzing && (
            <div className="pt-4 animate-fade-in">
              <StatsCards />
            </div>
          )}

          {/* CTA Card */}
          {!analysisResult && !isAnalyzing && (
            <div className="gradient-border rounded-xl p-4 flex items-center gap-4 animate-slide-up">
              <div className="w-12 h-12 rounded-full bg-warning/20 flex items-center justify-center flex-shrink-0">
                <Zap className="w-6 h-6 text-warning" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground">Análise com IA</h3>
                <p className="text-sm text-muted-foreground">
                  Nossa IA analisa gráficos e calendário econômico em tempo real
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Index;

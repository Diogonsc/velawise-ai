import { useState } from "react";
import { RotateCcw, Scan, Zap } from "lucide-react";
import { Header } from "@/components/Header";
import { ImageUpload } from "@/components/ImageUpload";
import { StatsCards } from "@/components/StatsCards";
import { AnalysisResult } from "@/components/AnalysisResult";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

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

      // Ensure the data has the expected structure
      const result: AnalysisResultData = {
        pair: data.pair || "N/D",
        direction1min: data.direction1min || "CALL",
        direction5min: data.direction5min || "CALL",
        confidence1min: data.confidence1min || 50,
        confidence5min: data.confidence5min || 50,
        analysis: data.analysis || "Análise não disponível",
        economicEvents: data.economicEvents || [],
        technicalIndicators: data.technicalIndicators || {
          trend: "N/D",
          support: "N/D",
          resistance: "N/D"
        }
      };

      setAnalysisResult(result);

      toast({
        title: "Análise concluída!",
        description: `Sugestão para ${result.pair}: ${result.direction1min} (1min) / ${result.direction5min} (5min)`,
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
              <StatsCards />
            </div>

            {/* CTA Card */}
            <div className="gradient-border rounded-xl p-4 flex items-center gap-4 animate-slide-up">
              <div className="w-12 h-12 rounded-full bg-warning/20 flex items-center justify-center flex-shrink-0">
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

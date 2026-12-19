import { useState, useCallback } from "react";
import { Upload, ImagePlus, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
  onImageSelect: (file: File, preview: string) => void;
  selectedImage: string | null;
  onClear: () => void;
}

// Reduz prints grandes antes do envio: lado maior de até 1024px em JPEG,
// mantendo a legibilidade de velas/indicadores e cortando o tempo de upload
// e de processamento da imagem pela IA (print real a 1280px estourou o
// tempo de resposta do tier gratuito em 2026-12-19). Imagens menores vão
// como estão.
const MAX_IMAGE_DIMENSION = 1024;

function readImage(file: File, onDone: (dataUrl: string) => void) {
  const reader = new FileReader();
  reader.onload = () => {
    const original = reader.result as string;
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(
        1,
        MAX_IMAGE_DIMENSION / Math.max(img.width, img.height),
      );
      if (scale === 1) {
        onDone(original);
        return;
      }
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        onDone(original);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      onDone(canvas.toDataURL("image/jpeg", 0.88));
    };
    img.onerror = () => onDone(original);
    img.src = original;
  };
  reader.readAsDataURL(file);
}

export function ImageUpload({ onImageSelect, selectedImage, onClear }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith("image/")) {
        readImage(file, (dataUrl) => onImageSelect(file, dataUrl));
      }
    }
  }, [onImageSelect]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      readImage(file, (dataUrl) => onImageSelect(file, dataUrl));
    }
  }, [onImageSelect]);

  if (selectedImage) {
    return (
      <div className="relative gradient-border rounded-xl overflow-hidden animate-scale-in">
        <img 
          src={selectedImage} 
          alt="Gráfico selecionado" 
          className="w-full h-64 object-cover"
        />
        <button
          onClick={onClear}
          className="absolute top-3 right-3 w-8 h-8 bg-background/90 backdrop-blur-xs rounded-full flex items-center justify-center text-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-background/90 to-transparent p-4">
          <p className="text-sm text-muted-foreground">Imagem do gráfico carregada</p>
        </div>
      </div>
    );
  }

  return (
    <div
      onDragEnter={handleDragIn}
      onDragLeave={handleDragOut}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      className={cn(
        "gradient-border rounded-xl p-8 transition-all duration-300 cursor-pointer group",
        isDragging && "dropzone-active glow-primary"
      )}
    >
      <label className="flex flex-col items-center justify-center cursor-pointer">
        <div className={cn(
          "w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 transition-all duration-300",
          "group-hover:bg-primary/20 group-hover:scale-110",
          isDragging && "bg-primary/30 scale-110"
        )}>
          {isDragging ? (
            <Upload className="w-8 h-8 text-primary" />
          ) : (
            <ImagePlus className="w-8 h-8 text-primary" />
          )}
        </div>
        
        <h3 className="text-lg font-semibold text-primary mb-2">
          Selecionar Gráfico
        </h3>
        <p className="text-sm text-muted-foreground text-center max-w-xs">
          Envie o print do seu gráfico de velas para análise detalhada
        </p>
        
        <input
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </label>
    </div>
  );
}

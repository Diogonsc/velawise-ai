import { useState, useCallback } from "react";
import { Upload, ImagePlus, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
  onImageSelect: (file: File, preview: string) => void;
  selectedImage: string | null;
  onClear: () => void;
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
        const reader = new FileReader();
        reader.onload = () => {
          onImageSelect(file, reader.result as string);
        };
        reader.readAsDataURL(file);
      }
    }
  }, [onImageSelect]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = () => {
        onImageSelect(file, reader.result as string);
      };
      reader.readAsDataURL(file);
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
          className="absolute top-3 right-3 w-8 h-8 bg-background/90 backdrop-blur-sm rounded-full flex items-center justify-center text-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background/90 to-transparent p-4">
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

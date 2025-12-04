import { TrendingUp, User } from "lucide-react";
import { Button } from "./ui/button";

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-primary" />
          </div>
          <span className="text-xl font-bold">
            <span className="text-primary">Trade</span>
            <span className="text-foreground">Vision</span>
          </span>
        </div>
        
        <Button variant="outline" size="icon" className="rounded-xl">
          <User className="w-5 h-5" />
        </Button>
      </div>
    </header>
  );
}

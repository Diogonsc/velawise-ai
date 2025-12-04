import { Users, BarChart3 } from "lucide-react";

export function StatsCards() {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="gradient-border rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Users className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Usuários Ativos</p>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-primary">247</span>
              <span className="text-xs text-muted-foreground">agora</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="gradient-border rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Análises Realizadas</p>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-primary">8.432</span>
              <span className="text-xs text-muted-foreground">hoje</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

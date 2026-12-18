import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, History as HistoryIcon, X } from "lucide-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

type Analysis = Tables<"analyses">;
type Outcome = "acerto" | "erro";

// Empate depende do payout configurado na gestão de risco:
// acertar mais de 100/(100+payout). Padrão 85% => 54,1%.
const TARGET_DECIDED = 30;

function statsFor(rows: Analysis[], tf: "1m" | "5m") {
  const calls = rows.filter((r) => r[`direction_${tf}`] !== "AGUARDAR");
  const decided = calls.filter((r) => r[`outcome_${tf}`] !== null);
  const hits = decided.filter((r) => r[`outcome_${tf}`] === "acerto").length;
  return {
    calls: calls.length,
    decided: decided.length,
    hits,
    rate: decided.length ? (hits / decided.length) * 100 : null,
  };
}

const fmtRate = (rate: number | null) =>
  rate === null ? "—" : `${rate.toFixed(1).replace(".", ",")}%`;

const fmtScore = (score: number | null) =>
  score === null ? "—" : score.toFixed(1).replace(".", ",");

// Critérios como ficam salvos em result.validationScore. Os 5 blocos que
// somam /14 primeiro; RSI/MACD/Bollinger/EMA são os componentes crus do
// bloco Momentum, mostrados para ver qual deles realmente antecede acerto.
const CRITERIA = [
  { key: "fibonacci", label: "Fibonacci", max: 3 },
  { key: "candlePattern", label: "Padrão de vela", max: 3 },
  { key: "supportResistance", label: "Suporte/Resistência", max: 2 },
  { key: "volume", label: "Volume", max: 2 },
  { key: "momentum", label: "Momentum (bloco)", max: 4 },
  { key: "rsi", label: "· RSI", max: 2 },
  { key: "macd", label: "· MACD", max: 2 },
  { key: "bollingerBands", label: "· Bollinger", max: 1 },
  { key: "ema", label: "· EMA", max: 1 },
] as const;

type CriterionKey = (typeof CRITERIA)[number]["key"];

function criterionScore(row: Analysis, key: CriterionKey): number | null {
  const vs = (
    row.result as { validationScore?: Record<string, unknown> } | null
  )?.validationScore;
  const value = vs?.[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

// Para cada critério: média da nota nas chamadas que acertaram vs. nas que
// erraram, e taxa de acerto quando o critério estava forte (>= 2/3 do teto).
// Cada timeframe marcado (1min/5min) conta como uma chamada decidida,
// igual ao contador de progresso acima.
function criterionStats(rows: Analysis[]) {
  const decided: { row: Analysis; hit: boolean }[] = [];
  for (const row of rows) {
    for (const tf of ["1m", "5m"] as const) {
      const outcome = row[`outcome_${tf}`];
      if (row[`direction_${tf}`] !== "AGUARDAR" && outcome !== null) {
        decided.push({ row, hit: outcome === "acerto" });
      }
    }
  }
  return CRITERIA.map(({ key, label, max }) => {
    const scored = decided
      .map(({ row, hit }) => ({ score: criterionScore(row, key), hit }))
      .filter(
        (s): s is { score: number; hit: boolean } => s.score !== null,
      );
    const avg = (list: typeof scored) =>
      list.length
        ? list.reduce((sum, s) => sum + s.score, 0) / list.length
        : null;
    const strong = scored.filter((s) => s.score >= (max * 2) / 3);
    const strongHits = strong.filter((s) => s.hit).length;
    return {
      key,
      label,
      max,
      n: scored.length,
      avgHit: avg(scored.filter((s) => s.hit)),
      avgMiss: avg(scored.filter((s) => !s.hit)),
      strongN: strong.length,
      strongRate: strong.length ? (strongHits / strong.length) * 100 : null,
    };
  }).filter((c) => c.n > 0);
}

function DirectionBadge({ direction }: { direction: string }) {
  const variant =
    direction === "CALL" ? "default" : direction === "PUT" ? "destructive" : "secondary";
  return <Badge variant={variant}>{direction}</Badge>;
}

const History = () => {
  const [rows, setRows] = useState<Analysis[]>([]);
  const [payout, setPayout] = useState(85);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("analyses")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) {
      toast({
        title: "Erro ao carregar histórico",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setRows(data ?? []);
    }
    const { data: userData } = await supabase.auth.getUser();
    if (userData?.user) {
      const { data: settings } = await supabase
        .from("user_settings")
        .select("payout_percent")
        .eq("user_id", userData.user.id)
        .maybeSingle();
      if (settings) setPayout(Number(settings.payout_percent));
    }
    setLoading(false);
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const mark = async (row: Analysis, tf: "1m" | "5m", outcome: Outcome) => {
    const field = `outcome_${tf}` as const;
    const next = row[field] === outcome ? null : outcome;
    const outcomeAt = new Date().toISOString();
    const { error } = await supabase
      .from("analyses")
      .update(
        tf === "1m"
          ? { outcome_1m: next, outcome_at: outcomeAt }
          : { outcome_5m: next, outcome_at: outcomeAt },
      )
      .eq("id", row.id);
    if (error) {
      toast({
        title: "Erro ao marcar resultado",
        description: error.message,
        variant: "destructive",
      });
      return;
    }
    setRows((prev) =>
      prev.map((r) => (r.id === row.id ? { ...r, [field]: next } : r)),
    );
  };

  const s1 = useMemo(() => statsFor(rows, "1m"), [rows]);
  const s5 = useMemo(() => statsFor(rows, "5m"), [rows]);
  const decided = s1.decided + s5.decided;
  const hits = s1.hits + s5.hits;
  const rate = decided ? (hits / decided) * 100 : null;
  const breakEven = (100 / (100 + payout)) * 100;
  const aguardar = rows.filter(
    (r) => r.direction_1m === "AGUARDAR" && r.direction_5m === "AGUARDAR",
  ).length;
  const criteria = useMemo(() => criterionStats(rows), [rows]);

  const outcomeButtons = (row: Analysis, tf: "1m" | "5m") => {
    if (row[`direction_${tf}`] === "AGUARDAR") {
      return <span className="text-xs text-muted-foreground">sem chamada</span>;
    }
    const current = row[`outcome_${tf}`];
    return (
      <div className="flex gap-1">
        <Button
          size="sm"
          variant={current === "acerto" ? "default" : "outline"}
          onClick={() => mark(row, tf, "acerto")}
          aria-label={`Marcar acerto ${tf}`}
        >
          <Check className="h-4 w-4" /> Acerto
        </Button>
        <Button
          size="sm"
          variant={current === "erro" ? "destructive" : "outline"}
          onClick={() => mark(row, tf, "erro")}
          aria-label={`Marcar erro ${tf}`}
        >
          <X className="h-4 w-4" /> Erro
        </Button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background grid-background">
      <Header />
      <main className="container mx-auto px-4 pt-24 pb-8 max-w-5xl space-y-6">
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <HistoryIcon className="h-6 w-6" /> Histórico de análises
        </h1>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">Análises registradas</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{rows.length}</p>
              <p className="text-xs text-muted-foreground">{aguardar} só AGUARDAR</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">Chamadas decididas</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{decided}</p>
              <p className="text-xs text-muted-foreground">
                1min: {s1.decided}/{s1.calls} · 5min: {s5.decided}/{s5.calls}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">Taxa de acerto</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{fmtRate(rate)}</p>
              <p className="text-xs text-muted-foreground">
                1min: {fmtRate(s1.rate)} · 5min: {fmtRate(s5.rate)} · empate em{" "}
                {breakEven.toFixed(1).replace(".", ",")}% (payout {payout}%)
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">
                Progresso p/ {TARGET_DECIDED} decididas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-3xl font-bold">
                {Math.min(decided, TARGET_DECIDED)}/{TARGET_DECIDED}
              </p>
              <Progress value={Math.min(100, (decided / TARGET_DECIDED) * 100)} />
              <p className="text-xs text-muted-foreground">
                Nada de dinheiro real antes de {TARGET_DECIDED} acima do empate.
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Estatística por critério</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {criteria.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Ainda sem chamada decidida com nota por critério. Conforme
                você marcar acerto/erro nas análises abaixo, esta tabela
                mostra quais critérios realmente antecedem acerto — e quais
                só fazem número.
              </p>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-muted-foreground">
                        <th className="py-1 pr-2 font-medium">Critério</th>
                        <th className="py-1 pr-2 font-medium">Nota média no acerto</th>
                        <th className="py-1 pr-2 font-medium">Nota média no erro</th>
                        <th className="py-1 pr-2 font-medium">Acerto com critério forte</th>
                        <th className="py-1 font-medium">Amostra</th>
                      </tr>
                    </thead>
                    <tbody>
                      {criteria.map((c) => (
                        <tr key={c.key} className="border-t border-border/50">
                          <td className="py-1.5 pr-2 font-medium">{c.label}</td>
                          <td className="py-1.5 pr-2">
                            {fmtScore(c.avgHit)}/{c.max}
                          </td>
                          <td className="py-1.5 pr-2">
                            {fmtScore(c.avgMiss)}/{c.max}
                          </td>
                          <td className="py-1.5 pr-2">
                            {fmtRate(c.strongRate)}
                            {c.strongN > 0 && (
                              <span className="text-xs text-muted-foreground">
                                {" "}
                                ({c.strongN} forte{c.strongN > 1 ? "s" : ""})
                              </span>
                            )}
                          </td>
                          <td className="py-1.5">{c.n}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-xs text-muted-foreground">
                  "Forte" = nota de pelo menos 2/3 do teto do critério. Cada
                  timeframe marcado (1min e 5min) conta como uma chamada.
                  {decided < TARGET_DECIDED
                    ? ` Com menos de ${TARGET_DECIDED} decididas isto é só leitura inicial, não conclusão: amostra pequena mente.`
                    : " Compare com o empate do payout antes de tirar conclusão."}
                </p>
              </>
            )}
          </CardContent>
        </Card>

        {loading ? (
          <p className="text-muted-foreground">Carregando…</p>
        ) : rows.length === 0 ? (
          <p className="text-muted-foreground">
            Nenhuma análise registrada ainda. Faça uma análise na tela inicial;
            ela é salva automaticamente aqui, inclusive AGUARDAR.
          </p>
        ) : (
          <div className="space-y-3">
            {rows.map((row) => (
              <Card key={row.id}>
                <CardContent className="pt-4 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{row.pair ?? "N/D"}</span>
                    <span className="text-sm text-muted-foreground">
                      {new Date(row.created_at).toLocaleString("pt-BR")}
                    </span>
                    {row.validation_score !== null && (
                      <Badge variant="outline">
                        {row.validation_score}/
                        {typeof (row.result as { validationScore?: { maxPossible?: number } } | null)
                          ?.validationScore?.maxPossible === "number"
                          ? (row.result as { validationScore: { maxPossible: number } })
                              .validationScore.maxPossible
                          : 18}{" "}
                        pts
                      </Badge>
                    )}
                    {typeof (row.result as { context?: { contextVerdict?: string } } | null)
                      ?.context?.contextVerdict === "string" && (
                      <Badge variant="outline">
                        contexto:{" "}
                        {(row.result as { context: { contextVerdict: string } }).context
                          .contextVerdict}
                      </Badge>
                    )}
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {(["1m", "5m"] as const).map((tf) => (
                      <div key={tf} className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">
                            {tf === "1m" ? "1 min" : "5 min"}
                          </span>
                          <DirectionBadge direction={row[`direction_${tf}`]} />
                          {row[`confidence_${tf}`] !== null && (
                            <span className="text-xs text-muted-foreground">
                              {row[`confidence_${tf}`]}%
                            </span>
                          )}
                        </div>
                        {outcomeButtons(row, tf)}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default History;

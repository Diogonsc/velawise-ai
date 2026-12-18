import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface RiskSettings {
  bankroll: number;
  risk_percent: number;
  max_daily_loss_percent: number;
  payout_percent: number;
}

const DEFAULT_RISK_SETTINGS: RiskSettings = {
  bankroll: 0,
  risk_percent: 1,
  max_daily_loss_percent: 3,
  payout_percent: 85,
};

/** Taxa de acerto mínima para empatar: 100 / (100 + payout). */
const breakEvenRate = (payoutPercent: number) =>
  payoutPercent > 0 ? (100 / (100 + payoutPercent)) * 100 : 100;

const fmtBRL = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const fmtPct = (value: number) => `${value.toFixed(1).replace(".", ",")}%`;

interface DailyResult {
  decided: number;
  hits: number;
  losses: number;
  /** Resultado do dia em unidades de entrada (acerto = +payout, erro = -1). */
  units: number;
}

/**
 * Painel de gestão de risco: banca, risco fixo por operação, perda máxima
 * do dia e payout. Sem martingale: o valor da entrada nunca aumenta após
 * uma perda; ao bater o limite diário, o dia acabou.
 */
export function RiskPanel() {
  const [settings, setSettings] = useState<RiskSettings>(DEFAULT_RISK_SETTINGS);
  const [draft, setDraft] = useState<RiskSettings>(DEFAULT_RISK_SETTINGS);
  const [daily, setDaily] = useState<DailyResult>({
    decided: 0,
    hits: 0,
    losses: 0,
    units: 0,
  });
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const load = useCallback(async () => {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;
    if (!user) return;

    const { data: saved } = await supabase
      .from("user_settings")
      .select("bankroll, risk_percent, max_daily_loss_percent, payout_percent")
      .eq("user_id", user.id)
      .maybeSingle();
    if (saved) {
      const loaded: RiskSettings = {
        bankroll: Number(saved.bankroll),
        risk_percent: Number(saved.risk_percent),
        max_daily_loss_percent: Number(saved.max_daily_loss_percent),
        payout_percent: Number(saved.payout_percent),
      };
      setSettings(loaded);
      setDraft(loaded);
    }

    // Resultados marcados hoje (horário local) estimam o P/L do dia.
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const { data: rows } = await supabase
      .from("analyses")
      .select("outcome_1m, outcome_5m")
      .eq("user_id", user.id)
      .gte("outcome_at", startOfToday.toISOString());
    let hits = 0;
    let losses = 0;
    for (const row of rows ?? []) {
      for (const outcome of [row.outcome_1m, row.outcome_5m]) {
        if (outcome === "acerto") hits += 1;
        if (outcome === "erro") losses += 1;
      }
    }
    setDaily({ decided: hits + losses, hits, losses, units: 0 });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const units = useMemo(
    () => daily.hits * (settings.payout_percent / 100) - daily.losses,
    [daily, settings.payout_percent],
  );
  const entryValue = (settings.bankroll * settings.risk_percent) / 100;
  const dailyLimitValue =
    (settings.bankroll * settings.max_daily_loss_percent) / 100;
  const dailyPlValue = units * entryValue;
  const dailyStopHit =
    settings.bankroll > 0 && dailyPlValue <= -dailyLimitValue;

  const save = async () => {
    setSaving(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;
      if (!user) throw new Error("Sessão expirada. Faça login novamente.");
      const payload = {
        user_id: user.id,
        bankroll: Math.max(0, draft.bankroll || 0),
        risk_percent: Math.min(10, Math.max(0.1, draft.risk_percent || 1)),
        max_daily_loss_percent: Math.min(
          50,
          Math.max(0.1, draft.max_daily_loss_percent || 3),
        ),
        payout_percent: Math.min(200, Math.max(1, draft.payout_percent || 85)),
        updated_at: new Date().toISOString(),
      };
      const { error } = await supabase
        .from("user_settings")
        .upsert(payload, { onConflict: "user_id" });
      if (error) throw error;
      setSettings(payload);
      setDraft(payload);
      toast({
        title: "Gestão de risco salva",
        description: `Entrada fixa de ${fmtBRL((payload.bankroll * payload.risk_percent) / 100)} por operação. Sem aumentar após perda.`,
      });
    } catch (error) {
      toast({
        title: "Erro ao salvar gestão de risco",
        description:
          error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const field = (
    label: string,
    key: keyof RiskSettings,
    step: string,
    hint: string,
  ) => (
    <div className="space-y-1">
      <Label htmlFor={`risk-${key}`}>{label}</Label>
      <Input
        id={`risk-${key}`}
        type="number"
        min="0"
        step={step}
        value={draft[key]}
        onChange={(e) =>
          setDraft((prev) => ({ ...prev, [key]: Number(e.target.value) }))
        }
      />
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldCheck className="h-5 w-5 text-primary" />
          Gestão de risco
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {field("Banca (R$)", "bankroll", "10", "Capital separado para operar.")}
          {field("Risco por operação (%)", "risk_percent", "0.5", "Padrão profissional: 1%. Valor fixo, nunca dobra após perda.")}
          {field("Perda máxima do dia (%)", "max_daily_loss_percent", "0.5", "Bateu o limite, o dia acabou. Sem tentar recuperar.")}
          {field("Payout (%)", "payout_percent", "1", "Retorno da corretora por acerto.")}
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-muted-foreground">Entrada máxima por operação</p>
            <p className="text-xl font-bold">
              {settings.bankroll > 0 ? fmtBRL(entryValue) : "defina a banca"}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Empate exige acertar mais de</p>
            <p className="text-xl font-bold">
              {fmtPct(breakEvenRate(settings.payout_percent))}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Resultado de hoje (marcado)</p>
            <p className="font-semibold">
              {daily.decided === 0
                ? "nenhum resultado marcado hoje"
                : `${daily.hits} acerto(s), ${daily.losses} erro(s) · ${units >= 0 ? "+" : ""}${units.toFixed(2).replace(".", ",")} unidade(s)${settings.bankroll > 0 ? ` (${fmtBRL(dailyPlValue)})` : ""}`}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Limite de perda do dia</p>
            <p className="font-semibold">
              {settings.bankroll > 0 ? fmtBRL(dailyLimitValue) : "—"}
            </p>
          </div>
        </div>

        {dailyStopHit && (
          <div className="flex items-start gap-2 rounded-lg border border-destructive bg-destructive/10 p-3 text-sm text-destructive">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              <strong>Limite diário atingido.</strong> Pare por hoje: não
              aumente a entrada para recuperar (isso é martingale e quebra
              banca). Volte amanhã com o mesmo risco fixo.
            </p>
          </div>
        )}

        <Button onClick={save} disabled={saving} variant="outline" className="w-full">
          {saving ? "Salvando…" : "Salvar gestão de risco"}
        </Button>
        <p className="text-xs text-muted-foreground">
          Risco fixo sempre: a entrada não muda depois de acerto nem de erro.
          Sinal nenhum compensa aposta grande demais.
        </p>
      </CardContent>
    </Card>
  );
}

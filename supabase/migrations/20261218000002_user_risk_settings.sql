-- Melhorias padrão profissional (itens 1-3): gestão de risco por usuário.
-- Contexto e nova pontuação (/14) vivem no resultado jsonb de analyses,
-- sem mudança de schema na tabela de histórico.
CREATE TABLE public.user_settings (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    bankroll NUMERIC NOT NULL DEFAULT 0 CHECK (bankroll >= 0),
    risk_percent NUMERIC NOT NULL DEFAULT 1
        CHECK (risk_percent > 0 AND risk_percent <= 10),
    max_daily_loss_percent NUMERIC NOT NULL DEFAULT 3
        CHECK (max_daily_loss_percent > 0 AND max_daily_loss_percent <= 50),
    payout_percent NUMERIC NOT NULL DEFAULT 85
        CHECK (payout_percent > 0 AND payout_percent <= 200),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

-- Cada usuário lê e grava só as próprias configurações de risco.
CREATE POLICY "Users can view their own risk settings"
ON public.user_settings FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own risk settings"
ON public.user_settings FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own risk settings"
ON public.user_settings FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own risk settings"
ON public.user_settings FOR DELETE
TO authenticated
USING (user_id = auth.uid());

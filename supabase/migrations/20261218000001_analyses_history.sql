-- Etapa 2: histórico de análises com validação de resultado.
-- Toda análise concluída é salva no servidor (analyze-chart, service role),
-- inclusive AGUARDAR e respostas de erro de parse, para a taxa de acerto
-- não nascer enviesada. A imagem NÃO é armazenada: privacidade e tamanho;
-- o resultado completo (jsonb) basta para auditar a decisão.
CREATE TYPE public.analysis_direction AS ENUM ('CALL', 'PUT', 'AGUARDAR');
CREATE TYPE public.analysis_outcome AS ENUM ('acerto', 'erro');

CREATE TABLE public.analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    pair TEXT,
    timeframe TEXT,
    direction_1m public.analysis_direction NOT NULL DEFAULT 'AGUARDAR',
    direction_5m public.analysis_direction NOT NULL DEFAULT 'AGUARDAR',
    confidence_1m NUMERIC,
    confidence_5m NUMERIC,
    validation_score NUMERIC,
    validation_percentage NUMERIC,
    result JSONB NOT NULL,
    outcome_1m public.analysis_outcome,
    outcome_5m public.analysis_outcome,
    outcome_at TIMESTAMP WITH TIME ZONE,
    notes TEXT
);

CREATE INDEX analyses_user_created_idx
    ON public.analyses (user_id, created_at DESC);

ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;

-- Usuário vê só as próprias análises; admin vê todas.
CREATE POLICY "Users can view their own analyses"
ON public.analyses FOR SELECT
TO authenticated
USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Sem policy de INSERT para authenticated: quem grava é a Edge Function
-- com service role, para o registro não poder ser pulado nem forjado.
-- Atualização só do resultado (colunas liberadas abaixo), dono ou admin.
CREATE POLICY "Users can mark outcome of their own analyses"
ON public.analyses FOR UPDATE
TO authenticated
USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
WITH CHECK (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Apagar análise destruiria a amostra de validação: só admin.
CREATE POLICY "Admins can delete analyses"
ON public.analyses FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Mesmo com RLS, o cliente só pode alterar os campos de resultado.
REVOKE UPDATE ON public.analyses FROM authenticated;
GRANT UPDATE (outcome_1m, outcome_5m, outcome_at, notes)
    ON public.analyses TO authenticated;

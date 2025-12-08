-- ============================================
-- SCHEMA COMPLETO DO BANCO DE DADOS
-- Projeto: Análise de Gráficos para Opções Binárias
-- Data de exportação: 2024-12-08
-- ============================================

-- ===========================================
-- TIPOS PERSONALIZADOS (ENUMS)
-- ===========================================

-- Tipo para roles de usuário
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- ===========================================
-- TABELAS
-- ===========================================

-- Tabela: user_profiles
-- Armazena informações de perfil dos usuários
CREATE TABLE public.user_profiles (
    id UUID NOT NULL PRIMARY KEY,
    email TEXT NOT NULL,
    full_name TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    created_by UUID
);

-- Tabela: user_roles
-- Armazena roles dos usuários (separada para segurança)
CREATE TABLE public.user_roles (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL,
    role public.app_role NOT NULL DEFAULT 'user'::app_role,
    UNIQUE (user_id)
);

-- ===========================================
-- ÍNDICES
-- ===========================================

-- Índice para busca por email
CREATE INDEX idx_user_profiles_email ON public.user_profiles(email);

-- Índice para busca por user_id em roles
CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);

-- ===========================================
-- FUNÇÕES DO BANCO DE DADOS
-- ===========================================

-- Função: has_role
-- Verifica se um usuário tem uma role específica
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles
        WHERE user_id = _user_id AND role = _role
    )
$$;

-- Função: get_user_role
-- Retorna a role de um usuário
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
    SELECT role
    FROM public.user_roles
    WHERE user_id = _user_id
    LIMIT 1
$$;

-- Função: handle_new_user
-- Trigger que cria perfil e role quando um novo usuário se registra
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
    -- Cria o perfil do usuário
    INSERT INTO public.user_profiles (id, email, full_name)
    VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data ->> 'full_name');
    
    -- Cria a role do usuário (padrão: 'user', ou role especificada nos metadados)
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, COALESCE((NEW.raw_user_meta_data ->> 'role')::app_role, 'user'));
    
    RETURN NEW;
END;
$$;

-- Função: update_updated_at_column
-- Atualiza automaticamente a coluna updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = 'public'
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

-- ===========================================
-- TRIGGERS
-- ===========================================

-- Trigger: on_auth_user_created
-- Dispara quando um novo usuário é criado no auth
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Trigger: update_user_profiles_updated_at
-- Atualiza updated_at em user_profiles
CREATE TRIGGER update_user_profiles_updated_at
    BEFORE UPDATE ON public.user_profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- ===========================================
-- ROW LEVEL SECURITY (RLS)
-- ===========================================

-- Habilita RLS nas tabelas
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------
-- Políticas para user_profiles
-- -----------------------------------------

-- Usuários podem ver seu próprio perfil, admins podem ver todos
CREATE POLICY "Users can view their own profile"
ON public.user_profiles
FOR SELECT
USING ((id = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role));

-- Usuários podem atualizar seu próprio perfil, admins podem atualizar qualquer um
CREATE POLICY "Users can update their own profile"
ON public.user_profiles
FOR UPDATE
USING ((id = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role));

-- Admins podem inserir perfis (ou usuário pode criar o próprio)
CREATE POLICY "Admins can insert profiles"
ON public.user_profiles
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR (id = auth.uid()));

-- Somente admins podem deletar perfis
CREATE POLICY "Admins can delete profiles"
ON public.user_profiles
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- -----------------------------------------
-- Políticas para user_roles
-- -----------------------------------------

-- Usuários podem ver sua própria role, admins podem ver todas
CREATE POLICY "Users can view their own role"
ON public.user_roles
FOR SELECT
USING ((user_id = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role));

-- Somente admins podem gerenciar roles
CREATE POLICY "Admins can manage roles"
ON public.user_roles
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- ===========================================
-- GRANTS (Permissões)
-- ===========================================

-- Permissões para usuários autenticados
GRANT SELECT, INSERT, UPDATE ON public.user_profiles TO authenticated;
GRANT SELECT ON public.user_roles TO authenticated;

-- Permissões para service role (usado pelas edge functions)
GRANT ALL ON public.user_profiles TO service_role;
GRANT ALL ON public.user_roles TO service_role;

-- Permissões para funções
GRANT EXECUTE ON FUNCTION public.has_role TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_role TO authenticated;

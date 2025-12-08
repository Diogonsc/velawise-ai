-- ============================================
-- SEED DATA - DADOS INICIAIS
-- Projeto: Análise de Gráficos para Opções Binárias
-- Data de exportação: 2024-12-08
-- ============================================

-- NOTA: Os dados de usuários são criados através do sistema de autenticação.
-- O primeiro usuário admin já foi criado via edge function.

-- ===========================================
-- USUÁRIO ADMIN INICIAL
-- ===========================================

-- O admin inicial foi criado com as seguintes credenciais:
-- Email: diogos.nascimento@outlook.com
-- Role: admin

-- Para criar um novo admin manualmente (após criar o usuário via auth):
-- 
-- UPDATE public.user_roles 
-- SET role = 'admin' 
-- WHERE user_id = 'UUID_DO_USUARIO';

-- ===========================================
-- EXEMPLO: Inserir dados de teste
-- ===========================================

-- Para ambiente de desenvolvimento, você pode inserir dados de teste aqui.
-- Exemplo:

-- INSERT INTO public.user_profiles (id, email, full_name, created_at)
-- VALUES 
--     ('uuid-aqui', 'teste@exemplo.com', 'Usuário Teste', now());

-- INSERT INTO public.user_roles (user_id, role)
-- VALUES 
--     ('uuid-aqui', 'user');

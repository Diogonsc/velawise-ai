-- ============================================
-- CONFIGURAÇÃO DE STORAGE BUCKETS
-- Projeto: Análise de Gráficos para Opções Binárias
-- Data de exportação: 2024-12-08
-- ============================================

-- NOTA: Este projeto atualmente não utiliza storage buckets.
-- Caso precise adicionar no futuro, use os exemplos abaixo:

-- ===========================================
-- EXEMPLO: Bucket para imagens de gráficos
-- ===========================================

-- Descomentar para criar o bucket:

-- INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- VALUES (
--     'chart-images',
--     'chart-images',
--     false,  -- privado (requer autenticação)
--     5242880,  -- 5MB limite
--     ARRAY['image/png', 'image/jpeg', 'image/webp']
-- );

-- -- Política: Usuários autenticados podem fazer upload de suas próprias imagens
-- CREATE POLICY "Users can upload their own chart images"
-- ON storage.objects
-- FOR INSERT
-- TO authenticated
-- WITH CHECK (
--     bucket_id = 'chart-images' 
--     AND auth.uid()::text = (storage.foldername(name))[1]
-- );

-- -- Política: Usuários podem ver suas próprias imagens
-- CREATE POLICY "Users can view their own chart images"
-- ON storage.objects
-- FOR SELECT
-- TO authenticated
-- USING (
--     bucket_id = 'chart-images' 
--     AND auth.uid()::text = (storage.foldername(name))[1]
-- );

-- -- Política: Usuários podem deletar suas próprias imagens
-- CREATE POLICY "Users can delete their own chart images"
-- ON storage.objects
-- FOR DELETE
-- TO authenticated
-- USING (
--     bucket_id = 'chart-images' 
--     AND auth.uid()::text = (storage.foldername(name))[1]
-- );

-- ===========================================
-- EXEMPLO: Bucket público para avatares
-- ===========================================

-- INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- VALUES (
--     'avatars',
--     'avatars',
--     true,  -- público
--     1048576,  -- 1MB limite
--     ARRAY['image/png', 'image/jpeg', 'image/webp']
-- );

-- CREATE POLICY "Avatar images are publicly accessible"
-- ON storage.objects
-- FOR SELECT
-- USING (bucket_id = 'avatars');

-- CREATE POLICY "Users can upload their own avatar"
-- ON storage.objects
-- FOR INSERT
-- TO authenticated
-- WITH CHECK (
--     bucket_id = 'avatars' 
--     AND auth.uid()::text = (storage.foldername(name))[1]
-- );

-- CREATE POLICY "Users can update their own avatar"
-- ON storage.objects
-- FOR UPDATE
-- TO authenticated
-- USING (
--     bucket_id = 'avatars' 
--     AND auth.uid()::text = (storage.foldername(name))[1]
-- );

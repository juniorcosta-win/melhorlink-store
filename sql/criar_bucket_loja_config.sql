-- =====================================================
-- CRIAR BUCKET 'loja-config' NO SUPABASE STORAGE
-- Execute este SQL no SQL Editor do Supabase
-- =====================================================

-- 1. Criar o bucket 'loja-config' (público para leitura)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'loja-config',
    'loja-config',
    true,  -- público para leitura
    5242880,  -- 5MB limite por arquivo
    ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];

-- =====================================================
-- POLÍTICAS DE ACESSO (RLS)
-- =====================================================

-- 2. Permitir leitura pública (qualquer pessoa pode ver as imagens)
CREATE POLICY "Leitura pública de imagens da loja"
ON storage.objects
FOR SELECT
USING (bucket_id = 'loja-config');

-- 3. Permitir upload para usuários autenticados
CREATE POLICY "Upload permitido para usuários autenticados"
ON storage.objects
FOR INSERT
WITH CHECK (
    bucket_id = 'loja-config'
    AND auth.role() = 'authenticated'
);

-- 4. Permitir atualização para usuários autenticados
CREATE POLICY "Atualização permitida para usuários autenticados"
ON storage.objects
FOR UPDATE
USING (
    bucket_id = 'loja-config'
    AND auth.role() = 'authenticated'
);

-- 5. Permitir exclusão para usuários autenticados
CREATE POLICY "Exclusão permitida para usuários autenticados"
ON storage.objects
FOR DELETE
USING (
    bucket_id = 'loja-config'
    AND auth.role() = 'authenticated'
);

-- =====================================================
-- ALTERNATIVA: Políticas mais permissivas (para desenvolvimento)
-- Use estas se tiver problemas com autenticação
-- =====================================================

/*
-- Remover políticas anteriores se necessário
DROP POLICY IF EXISTS "Leitura pública de imagens da loja" ON storage.objects;
DROP POLICY IF EXISTS "Upload permitido para usuários autenticados" ON storage.objects;
DROP POLICY IF EXISTS "Atualização permitida para usuários autenticados" ON storage.objects;
DROP POLICY IF EXISTS "Exclusão permitida para usuários autenticados" ON storage.objects;

-- Política permissiva para SELECT (leitura)
CREATE POLICY "Acesso público leitura loja-config"
ON storage.objects
FOR SELECT
USING (bucket_id = 'loja-config');

-- Política permissiva para INSERT (upload) - QUALQUER UM pode fazer upload
CREATE POLICY "Acesso público upload loja-config"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'loja-config');

-- Política permissiva para UPDATE
CREATE POLICY "Acesso público update loja-config"
ON storage.objects
FOR UPDATE
USING (bucket_id = 'loja-config');

-- Política permissiva para DELETE
CREATE POLICY "Acesso público delete loja-config"
ON storage.objects
FOR DELETE
USING (bucket_id = 'loja-config');
*/

-- =====================================================
-- VERIFICAR SE O BUCKET FOI CRIADO
-- =====================================================
SELECT * FROM storage.buckets WHERE id = 'loja-config';

-- =====================================================
-- VERIFICAR POLÍTICAS DO BUCKET
-- =====================================================
SELECT policyname, permissive, roles, cmd, qual
FROM pg_policies 
WHERE tablename = 'objects' 
AND schemaname = 'storage'
AND policyname LIKE '%loja%';

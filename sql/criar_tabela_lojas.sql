-- =====================================================
-- CRIAR TABELA 'lojas' - SISTEMA MULTI-LOJAS
-- Execute este SQL no SQL Editor do Supabase
-- =====================================================

-- 1. Habilitar extensão UUID se ainda não estiver habilitada
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 2. CRIAR TABELA PRINCIPAL: lojas
-- =====================================================
CREATE TABLE IF NOT EXISTS lojas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    nome_loja TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    descricao_loja TEXT,
    logo_url TEXT,
    favicon_url TEXT,
    banner_principal_url TEXT,
    banner_altura INT DEFAULT 400,
    cor_primaria TEXT DEFAULT '#4CAF50',
    cor_secundaria TEXT DEFAULT '#667eea',
    cor_destaque TEXT DEFAULT '#ff6b6b',
    cor_fundo TEXT DEFAULT '#ffffff',
    email_contato TEXT,
    telefone_contato TEXT,
    endereco TEXT,
    facebook_url TEXT,
    instagram_url TEXT,
    whatsapp_url TEXT,
    twitter_url TEXT,
    youtube_url TEXT,
    texto_footer TEXT,
    status TEXT DEFAULT 'rascunho', -- rascunho, publicada, suspensa
    dominio_customizado TEXT, -- para domínio próprio (futuro)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 3. HABILITAR RLS (Row Level Security)
-- =====================================================
ALTER TABLE lojas ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 4. POLÍTICAS DE ACESSO
-- =====================================================

-- Política: Leitura pública de lojas publicadas (para loja-publica.html)
CREATE POLICY "Lojas publicadas são públicas"
ON lojas FOR SELECT
USING (status = 'publicada');

-- Política: Usuários podem ver suas próprias lojas (qualquer status)
CREATE POLICY "Usuários podem ver próprias lojas"
ON lojas FOR SELECT
USING (auth.uid() = user_id);

-- Política: Usuários podem criar lojas
CREATE POLICY "Usuários podem criar lojas"
ON lojas FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Política: Usuários podem atualizar próprias lojas
CREATE POLICY "Usuários podem atualizar próprias lojas"
ON lojas FOR UPDATE
USING (auth.uid() = user_id);

-- Política: Usuários podem deletar próprias lojas
CREATE POLICY "Usuários podem deletar próprias lojas"
ON lojas FOR DELETE
USING (auth.uid() = user_id);

-- =====================================================
-- 5. TRIGGER PARA ATUALIZAR updated_at
-- =====================================================
CREATE OR REPLACE FUNCTION update_lojas_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_lojas_updated_at
    BEFORE UPDATE ON lojas
    FOR EACH ROW
    EXECUTE FUNCTION update_lojas_updated_at();

-- =====================================================
-- 6. ÍNDICES PARA PERFORMANCE
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_lojas_user_id ON lojas(user_id);
CREATE INDEX IF NOT EXISTS idx_lojas_slug ON lojas(slug);
CREATE INDEX IF NOT EXISTS idx_lojas_status ON lojas(status);

-- =====================================================
-- 7. VERIFICAR TABELA CRIADA
-- =====================================================
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'lojas'
ORDER BY ordinal_position;

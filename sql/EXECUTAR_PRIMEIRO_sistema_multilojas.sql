-- =====================================================
-- SQL COMPLETO: SISTEMA MULTI-LOJAS
-- Execute este SQL no SQL Editor do Supabase
-- ORDEM DE EXECUÇÃO: 1º este arquivo
-- =====================================================

-- =====================================================
-- 1. EXTENSÕES NECESSÁRIAS
-- =====================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 2. CRIAR TABELA: lojas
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
    dominio_customizado TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 3. RLS E POLÍTICAS PARA LOJAS
-- =====================================================
ALTER TABLE lojas ENABLE ROW LEVEL SECURITY;

-- Lojas publicadas são públicas
CREATE POLICY "Lojas publicadas são públicas"
ON lojas FOR SELECT
USING (status = 'publicada');

-- Usuários podem ver próprias lojas
CREATE POLICY "Usuários podem ver próprias lojas"
ON lojas FOR SELECT
USING (auth.uid() = user_id);

-- Usuários podem criar lojas
CREATE POLICY "Usuários podem criar lojas"
ON lojas FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Usuários podem atualizar próprias lojas
CREATE POLICY "Usuários podem atualizar próprias lojas"
ON lojas FOR UPDATE
USING (auth.uid() = user_id);

-- Usuários podem deletar próprias lojas
CREATE POLICY "Usuários podem deletar próprias lojas"
ON lojas FOR DELETE
USING (auth.uid() = user_id);

-- =====================================================
-- 4. TRIGGER PARA updated_at
-- =====================================================
CREATE OR REPLACE FUNCTION update_lojas_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_lojas_updated_at ON lojas;
CREATE TRIGGER trigger_update_lojas_updated_at
    BEFORE UPDATE ON lojas
    FOR EACH ROW
    EXECUTE FUNCTION update_lojas_updated_at();

-- =====================================================
-- 5. ÍNDICES PARA LOJAS
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_lojas_user_id ON lojas(user_id);
CREATE INDEX IF NOT EXISTS idx_lojas_slug ON lojas(slug);
CREATE INDEX IF NOT EXISTS idx_lojas_status ON lojas(status);

-- =====================================================
-- 6. ADICIONAR loja_id ÀS TABELAS EXISTENTES
-- =====================================================

-- Verificar se coluna existe antes de adicionar
DO $$
BEGIN
    -- Categorias
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'categorias' AND column_name = 'loja_id') THEN
        ALTER TABLE categorias ADD COLUMN loja_id UUID REFERENCES lojas(id) ON DELETE CASCADE;
    END IF;
    
    -- Produtos
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'produtos' AND column_name = 'loja_id') THEN
        ALTER TABLE produtos ADD COLUMN loja_id UUID REFERENCES lojas(id) ON DELETE CASCADE;
    END IF;
    
    -- Pedidos
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'pedidos' AND column_name = 'loja_id') THEN
        ALTER TABLE pedidos ADD COLUMN loja_id UUID REFERENCES lojas(id) ON DELETE CASCADE;
    END IF;
    
    -- Clientes
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'clientes' AND column_name = 'loja_id') THEN
        ALTER TABLE clientes ADD COLUMN loja_id UUID REFERENCES lojas(id) ON DELETE CASCADE;
    END IF;
END $$;

-- =====================================================
-- 7. ÍNDICES PARA loja_id
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_categorias_loja ON categorias(loja_id);
CREATE INDEX IF NOT EXISTS idx_produtos_loja ON produtos(loja_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_loja ON pedidos(loja_id);
CREATE INDEX IF NOT EXISTS idx_clientes_loja ON clientes(loja_id);

-- =====================================================
-- 8. ATUALIZAR POLÍTICAS RLS DAS TABELAS
-- =====================================================

-- ===== CATEGORIAS =====
DROP POLICY IF EXISTS "Categorias são públicas" ON categorias;
DROP POLICY IF EXISTS "Leitura pública de categorias" ON categorias;
DROP POLICY IF EXISTS "Categorias de lojas publicadas são públicas" ON categorias;
DROP POLICY IF EXISTS "Dono pode criar categorias" ON categorias;
DROP POLICY IF EXISTS "Dono pode atualizar categorias" ON categorias;
DROP POLICY IF EXISTS "Dono pode deletar categorias" ON categorias;

CREATE POLICY "Categorias de lojas publicadas são públicas"
ON categorias FOR SELECT
USING (
    loja_id IS NULL 
    OR EXISTS (SELECT 1 FROM lojas WHERE lojas.id = categorias.loja_id AND lojas.status = 'publicada')
    OR EXISTS (SELECT 1 FROM lojas WHERE lojas.id = categorias.loja_id AND lojas.user_id = auth.uid())
);

CREATE POLICY "Dono pode criar categorias"
ON categorias FOR INSERT
WITH CHECK (
    loja_id IS NULL 
    OR EXISTS (SELECT 1 FROM lojas WHERE lojas.id = categorias.loja_id AND lojas.user_id = auth.uid())
);

CREATE POLICY "Dono pode atualizar categorias"
ON categorias FOR UPDATE
USING (
    loja_id IS NULL 
    OR EXISTS (SELECT 1 FROM lojas WHERE lojas.id = categorias.loja_id AND lojas.user_id = auth.uid())
);

CREATE POLICY "Dono pode deletar categorias"
ON categorias FOR DELETE
USING (
    loja_id IS NULL 
    OR EXISTS (SELECT 1 FROM lojas WHERE lojas.id = categorias.loja_id AND lojas.user_id = auth.uid())
);

-- ===== PRODUTOS =====
DROP POLICY IF EXISTS "Produtos são públicos" ON produtos;
DROP POLICY IF EXISTS "Leitura pública de produtos" ON produtos;
DROP POLICY IF EXISTS "Produtos de lojas publicadas são públicos" ON produtos;
DROP POLICY IF EXISTS "Dono pode criar produtos" ON produtos;
DROP POLICY IF EXISTS "Dono pode atualizar produtos" ON produtos;
DROP POLICY IF EXISTS "Dono pode deletar produtos" ON produtos;

CREATE POLICY "Produtos de lojas publicadas são públicos"
ON produtos FOR SELECT
USING (
    loja_id IS NULL 
    OR EXISTS (SELECT 1 FROM lojas WHERE lojas.id = produtos.loja_id AND lojas.status = 'publicada')
    OR EXISTS (SELECT 1 FROM lojas WHERE lojas.id = produtos.loja_id AND lojas.user_id = auth.uid())
);

CREATE POLICY "Dono pode criar produtos"
ON produtos FOR INSERT
WITH CHECK (
    loja_id IS NULL 
    OR EXISTS (SELECT 1 FROM lojas WHERE lojas.id = produtos.loja_id AND lojas.user_id = auth.uid())
);

CREATE POLICY "Dono pode atualizar produtos"
ON produtos FOR UPDATE
USING (
    loja_id IS NULL 
    OR EXISTS (SELECT 1 FROM lojas WHERE lojas.id = produtos.loja_id AND lojas.user_id = auth.uid())
);

CREATE POLICY "Dono pode deletar produtos"
ON produtos FOR DELETE
USING (
    loja_id IS NULL 
    OR EXISTS (SELECT 1 FROM lojas WHERE lojas.id = produtos.loja_id AND lojas.user_id = auth.uid())
);

-- ===== PEDIDOS =====
DROP POLICY IF EXISTS "Pedidos do dono" ON pedidos;
DROP POLICY IF EXISTS "Leitura de pedidos" ON pedidos;
DROP POLICY IF EXISTS "Dono pode ver pedidos da loja" ON pedidos;
DROP POLICY IF EXISTS "Clientes podem criar pedidos" ON pedidos;
DROP POLICY IF EXISTS "Dono pode atualizar pedidos" ON pedidos;

CREATE POLICY "Dono pode ver pedidos da loja"
ON pedidos FOR SELECT
USING (
    loja_id IS NULL 
    OR EXISTS (SELECT 1 FROM lojas WHERE lojas.id = pedidos.loja_id AND lojas.user_id = auth.uid())
);

CREATE POLICY "Clientes podem criar pedidos"
ON pedidos FOR INSERT
WITH CHECK (true);

CREATE POLICY "Dono pode atualizar pedidos"
ON pedidos FOR UPDATE
USING (
    loja_id IS NULL 
    OR EXISTS (SELECT 1 FROM lojas WHERE lojas.id = pedidos.loja_id AND lojas.user_id = auth.uid())
);

-- ===== CLIENTES =====
DROP POLICY IF EXISTS "Clientes do dono" ON clientes;
DROP POLICY IF EXISTS "Leitura de clientes" ON clientes;
DROP POLICY IF EXISTS "Dono pode ver clientes da loja" ON clientes;
DROP POLICY IF EXISTS "Clientes podem se cadastrar" ON clientes;
DROP POLICY IF EXISTS "Dono pode atualizar clientes" ON clientes;

CREATE POLICY "Dono pode ver clientes da loja"
ON clientes FOR SELECT
USING (
    loja_id IS NULL 
    OR EXISTS (SELECT 1 FROM lojas WHERE lojas.id = clientes.loja_id AND lojas.user_id = auth.uid())
);

CREATE POLICY "Clientes podem se cadastrar"
ON clientes FOR INSERT
WITH CHECK (true);

CREATE POLICY "Dono pode atualizar clientes"
ON clientes FOR UPDATE
USING (
    loja_id IS NULL 
    OR EXISTS (SELECT 1 FROM lojas WHERE lojas.id = clientes.loja_id AND lojas.user_id = auth.uid())
);

-- =====================================================
-- 9. VERIFICAÇÃO FINAL
-- =====================================================
SELECT 
    'lojas' as tabela, 
    count(*) as registros 
FROM lojas
UNION ALL
SELECT 'categorias', count(*) FROM categorias
UNION ALL
SELECT 'produtos', count(*) FROM produtos
UNION ALL
SELECT 'pedidos', count(*) FROM pedidos
UNION ALL
SELECT 'clientes', count(*) FROM clientes;

-- Verificar colunas loja_id
SELECT 
    table_name,
    column_name,
    data_type
FROM information_schema.columns
WHERE column_name = 'loja_id'
AND table_schema = 'public';

-- =====================================================
-- PRONTO! Sistema multi-lojas configurado.
-- Próximos passos:
-- 1. Criar um usuário no Supabase Auth
-- 2. Acessar criar-loja.html para criar sua primeira loja
-- 3. Personalizar a loja no admin-loja.html
-- 4. Publicar a loja para torná-la acessível publicamente
-- =====================================================

-- =====================================================
-- ADICIONAR loja_id ÀS TABELAS EXISTENTES
-- Execute este SQL APÓS criar a tabela lojas
-- =====================================================

-- =====================================================
-- 1. ADICIONAR COLUNA loja_id ÀS TABELAS
-- =====================================================

-- Tabela: categorias
ALTER TABLE categorias 
ADD COLUMN IF NOT EXISTS loja_id UUID REFERENCES lojas(id) ON DELETE CASCADE;

-- Tabela: produtos
ALTER TABLE produtos 
ADD COLUMN IF NOT EXISTS loja_id UUID REFERENCES lojas(id) ON DELETE CASCADE;

-- Tabela: pedidos
ALTER TABLE pedidos 
ADD COLUMN IF NOT EXISTS loja_id UUID REFERENCES lojas(id) ON DELETE CASCADE;

-- Tabela: clientes
ALTER TABLE clientes 
ADD COLUMN IF NOT EXISTS loja_id UUID REFERENCES lojas(id) ON DELETE CASCADE;

-- =====================================================
-- 2. CRIAR ÍNDICES PARA PERFORMANCE
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_categorias_loja ON categorias(loja_id);
CREATE INDEX IF NOT EXISTS idx_produtos_loja ON produtos(loja_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_loja ON pedidos(loja_id);
CREATE INDEX IF NOT EXISTS idx_clientes_loja ON clientes(loja_id);

-- =====================================================
-- 3. ATUALIZAR POLÍTICAS RLS - CATEGORIAS
-- =====================================================

-- Remover políticas antigas se existirem
DROP POLICY IF EXISTS "Categorias são públicas" ON categorias;
DROP POLICY IF EXISTS "Leitura pública de categorias" ON categorias;
DROP POLICY IF EXISTS "Permitir leitura de categorias de lojas publicadas" ON categorias;
DROP POLICY IF EXISTS "Permitir CRUD para dono da loja" ON categorias;

-- Leitura pública: categorias de lojas publicadas
CREATE POLICY "Categorias de lojas publicadas são públicas"
ON categorias FOR SELECT
USING (
    loja_id IS NULL 
    OR 
    EXISTS (
        SELECT 1 FROM lojas 
        WHERE lojas.id = categorias.loja_id 
        AND lojas.status = 'publicada'
    )
    OR
    EXISTS (
        SELECT 1 FROM lojas 
        WHERE lojas.id = categorias.loja_id 
        AND lojas.user_id = auth.uid()
    )
);

-- Insert: apenas dono da loja
CREATE POLICY "Dono pode criar categorias"
ON categorias FOR INSERT
WITH CHECK (
    loja_id IS NULL 
    OR 
    EXISTS (
        SELECT 1 FROM lojas 
        WHERE lojas.id = categorias.loja_id 
        AND lojas.user_id = auth.uid()
    )
);

-- Update: apenas dono da loja
CREATE POLICY "Dono pode atualizar categorias"
ON categorias FOR UPDATE
USING (
    loja_id IS NULL 
    OR 
    EXISTS (
        SELECT 1 FROM lojas 
        WHERE lojas.id = categorias.loja_id 
        AND lojas.user_id = auth.uid()
    )
);

-- Delete: apenas dono da loja
CREATE POLICY "Dono pode deletar categorias"
ON categorias FOR DELETE
USING (
    loja_id IS NULL 
    OR 
    EXISTS (
        SELECT 1 FROM lojas 
        WHERE lojas.id = categorias.loja_id 
        AND lojas.user_id = auth.uid()
    )
);

-- =====================================================
-- 4. ATUALIZAR POLÍTICAS RLS - PRODUTOS
-- =====================================================

DROP POLICY IF EXISTS "Produtos são públicos" ON produtos;
DROP POLICY IF EXISTS "Leitura pública de produtos" ON produtos;
DROP POLICY IF EXISTS "Permitir leitura de produtos de lojas publicadas" ON produtos;
DROP POLICY IF EXISTS "Permitir CRUD para dono da loja produtos" ON produtos;

CREATE POLICY "Produtos de lojas publicadas são públicos"
ON produtos FOR SELECT
USING (
    loja_id IS NULL 
    OR 
    EXISTS (
        SELECT 1 FROM lojas 
        WHERE lojas.id = produtos.loja_id 
        AND lojas.status = 'publicada'
    )
    OR
    EXISTS (
        SELECT 1 FROM lojas 
        WHERE lojas.id = produtos.loja_id 
        AND lojas.user_id = auth.uid()
    )
);

CREATE POLICY "Dono pode criar produtos"
ON produtos FOR INSERT
WITH CHECK (
    loja_id IS NULL 
    OR 
    EXISTS (
        SELECT 1 FROM lojas 
        WHERE lojas.id = produtos.loja_id 
        AND lojas.user_id = auth.uid()
    )
);

CREATE POLICY "Dono pode atualizar produtos"
ON produtos FOR UPDATE
USING (
    loja_id IS NULL 
    OR 
    EXISTS (
        SELECT 1 FROM lojas 
        WHERE lojas.id = produtos.loja_id 
        AND lojas.user_id = auth.uid()
    )
);

CREATE POLICY "Dono pode deletar produtos"
ON produtos FOR DELETE
USING (
    loja_id IS NULL 
    OR 
    EXISTS (
        SELECT 1 FROM lojas 
        WHERE lojas.id = produtos.loja_id 
        AND lojas.user_id = auth.uid()
    )
);

-- =====================================================
-- 5. ATUALIZAR POLÍTICAS RLS - PEDIDOS
-- =====================================================

DROP POLICY IF EXISTS "Pedidos do dono" ON pedidos;
DROP POLICY IF EXISTS "Leitura de pedidos" ON pedidos;

CREATE POLICY "Dono pode ver pedidos da loja"
ON pedidos FOR SELECT
USING (
    loja_id IS NULL 
    OR 
    EXISTS (
        SELECT 1 FROM lojas 
        WHERE lojas.id = pedidos.loja_id 
        AND lojas.user_id = auth.uid()
    )
);

CREATE POLICY "Clientes podem criar pedidos"
ON pedidos FOR INSERT
WITH CHECK (true); -- Qualquer um pode criar pedido (cliente na loja pública)

CREATE POLICY "Dono pode atualizar pedidos"
ON pedidos FOR UPDATE
USING (
    loja_id IS NULL 
    OR 
    EXISTS (
        SELECT 1 FROM lojas 
        WHERE lojas.id = pedidos.loja_id 
        AND lojas.user_id = auth.uid()
    )
);

-- =====================================================
-- 6. ATUALIZAR POLÍTICAS RLS - CLIENTES
-- =====================================================

DROP POLICY IF EXISTS "Clientes do dono" ON clientes;
DROP POLICY IF EXISTS "Leitura de clientes" ON clientes;

CREATE POLICY "Dono pode ver clientes da loja"
ON clientes FOR SELECT
USING (
    loja_id IS NULL 
    OR 
    EXISTS (
        SELECT 1 FROM lojas 
        WHERE lojas.id = clientes.loja_id 
        AND lojas.user_id = auth.uid()
    )
);

CREATE POLICY "Clientes podem se cadastrar"
ON clientes FOR INSERT
WITH CHECK (true); -- Qualquer um pode se cadastrar como cliente

CREATE POLICY "Dono pode atualizar clientes"
ON clientes FOR UPDATE
USING (
    loja_id IS NULL 
    OR 
    EXISTS (
        SELECT 1 FROM lojas 
        WHERE lojas.id = clientes.loja_id 
        AND lojas.user_id = auth.uid()
    )
);

-- =====================================================
-- 7. VERIFICAR ALTERAÇÕES
-- =====================================================
SELECT 
    table_name,
    column_name,
    data_type
FROM information_schema.columns
WHERE column_name = 'loja_id'
AND table_schema = 'public';

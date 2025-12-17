-- ============================================
-- CicloPet - Adicionar campos de desconto
-- ============================================
-- Este script adiciona os campos necessários para o sistema de desconto percentual
-- Execute no SQL Editor do Supabase

-- 1. Adicionar coluna preco_base (preço original antes do desconto)
ALTER TABLE produtos 
ADD COLUMN IF NOT EXISTS preco_base NUMERIC(10,2) DEFAULT NULL;

-- 2. Adicionar coluna desconto (porcentagem de desconto: 0-100)
ALTER TABLE produtos 
ADD COLUMN IF NOT EXISTS desconto NUMERIC(5,2) DEFAULT 0;

-- 3. Adicionar comentários para documentação
COMMENT ON COLUMN produtos.preco_base IS 'Preço base do produto antes de aplicar desconto percentual';
COMMENT ON COLUMN produtos.desconto IS 'Desconto em porcentagem aplicado ao produto (0-100)';

-- 4. Adicionar índice para consultas por produtos com desconto
CREATE INDEX IF NOT EXISTS idx_produtos_desconto 
ON produtos(desconto) 
WHERE desconto > 0;

-- 5. (Opcional) Atualizar produtos existentes com preco_base igual ao preco atual
-- Execute apenas se quiser manter o preço atual como base para os produtos já cadastrados
-- UPDATE produtos 
-- SET preco_base = preco 
-- WHERE preco_base IS NULL;

-- Verificar as alterações
SELECT 
    column_name, 
    data_type, 
    column_default,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'produtos' 
  AND column_name IN ('preco', 'preco_base', 'desconto', 'preco_antigo')
ORDER BY column_name;

-- =====================================================
-- CicloPet - Criação da Tabela de Categorias
-- Execute este SQL no Supabase SQL Editor
-- =====================================================

-- Criar tabela de categorias se não existir
CREATE TABLE IF NOT EXISTS categorias (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    icone VARCHAR(500) DEFAULT '📁',
    descricao TEXT,
    ativo BOOLEAN DEFAULT true,
    categoria_pai_id INTEGER REFERENCES categorias(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_categorias_slug ON categorias(slug);
CREATE INDEX IF NOT EXISTS idx_categorias_ativo ON categorias(ativo);
CREATE INDEX IF NOT EXISTS idx_categorias_pai ON categorias(categoria_pai_id);

-- Habilitar RLS (Row Level Security)
ALTER TABLE categorias ENABLE ROW LEVEL SECURITY;

-- Política para permitir leitura pública das categorias ativas
CREATE POLICY IF NOT EXISTS "Categorias ativas são visíveis publicamente" 
ON categorias FOR SELECT 
USING (ativo = true);

-- Política para permitir todas as operações (para o admin)
-- NOTA: Em produção, você deve restringir isso a usuários autenticados/admins
CREATE POLICY IF NOT EXISTS "Permitir todas as operações" 
ON categorias FOR ALL 
USING (true) 
WITH CHECK (true);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_categorias_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_categorias_updated_at ON categorias;
CREATE TRIGGER trigger_update_categorias_updated_at
    BEFORE UPDATE ON categorias
    FOR EACH ROW
    EXECUTE FUNCTION update_categorias_updated_at();

-- =====================================================
-- IMPORTANTE: Se as políticas já existirem, use estes comandos:
-- =====================================================

-- Se precisar recriar as políticas, primeiro delete as existentes:
-- DROP POLICY IF EXISTS "Categorias ativas são visíveis publicamente" ON categorias;
-- DROP POLICY IF EXISTS "Permitir todas as operações" ON categorias;

-- Depois execute os CREATE POLICY acima novamente.

-- =====================================================
-- Inserir algumas categorias de exemplo (opcional)
-- =====================================================

-- INSERT INTO categorias (nome, slug, icone, descricao, ativo) VALUES
-- ('Cachorros', 'cachorros', '🐕', 'Produtos para cães', true),
-- ('Gatos', 'gatos', '🐈', 'Produtos para gatos', true),
-- ('Ração', 'racao', '🍖', 'Rações e alimentos', true),
-- ('Brinquedos', 'brinquedos', '🎾', 'Brinquedos para pets', true),
-- ('Higiene', 'higiene', '🧴', 'Produtos de higiene', true),
-- ('Acessórios', 'acessorios', '🎀', 'Coleiras, guias e acessórios', true);

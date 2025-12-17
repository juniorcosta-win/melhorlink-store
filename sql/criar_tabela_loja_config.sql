-- ============================================
-- CicloPet - Tabela de Configuração da Loja
-- ============================================
-- Execute no SQL Editor do Supabase

-- 1. Habilitar extensão uuid se não existir
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Criar tabela de configurações
CREATE TABLE IF NOT EXISTS loja_config (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome_loja TEXT NOT NULL DEFAULT 'CicloPet',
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
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Adicionar comentários
COMMENT ON TABLE loja_config IS 'Configurações de personalização da loja virtual';
COMMENT ON COLUMN loja_config.nome_loja IS 'Nome da loja exibido no header e título';
COMMENT ON COLUMN loja_config.descricao_loja IS 'Descrição/tagline da loja';
COMMENT ON COLUMN loja_config.logo_url IS 'URL da logo (armazenada no Supabase Storage)';
COMMENT ON COLUMN loja_config.favicon_url IS 'URL do favicon';
COMMENT ON COLUMN loja_config.banner_principal_url IS 'URL do banner principal da home';
COMMENT ON COLUMN loja_config.banner_altura IS 'Altura do banner em pixels';
COMMENT ON COLUMN loja_config.cor_primaria IS 'Cor primária da marca (hex)';
COMMENT ON COLUMN loja_config.cor_secundaria IS 'Cor secundária da marca (hex)';
COMMENT ON COLUMN loja_config.cor_destaque IS 'Cor de destaque/promoções (hex)';
COMMENT ON COLUMN loja_config.cor_fundo IS 'Cor de fundo geral (hex)';

-- 4. Habilitar RLS (Row Level Security)
ALTER TABLE loja_config ENABLE ROW LEVEL SECURITY;

-- 5. Política para leitura pública
CREATE POLICY "loja_config_select_policy" 
ON loja_config 
FOR SELECT 
USING (true);

-- 6. Política para update
CREATE POLICY "loja_config_update_policy" 
ON loja_config 
FOR UPDATE 
USING (true);

-- 7. Política para insert
CREATE POLICY "loja_config_insert_policy" 
ON loja_config 
FOR INSERT 
WITH CHECK (true);

-- 8. Política para delete (opcional)
CREATE POLICY "loja_config_delete_policy" 
ON loja_config 
FOR DELETE 
USING (true);

-- 9. Inserir configuração padrão se não existir
INSERT INTO loja_config (
    nome_loja, 
    descricao_loja, 
    cor_primaria, 
    cor_secundaria, 
    cor_destaque,
    cor_fundo,
    banner_altura,
    texto_footer
) 
SELECT 
    'CicloPet', 
    'Produtos premium para seus pets',
    '#4CAF50',
    '#667eea',
    '#ff6b6b',
    '#ffffff',
    400,
    '© 2024 CicloPet - Todos os direitos reservados'
WHERE NOT EXISTS (SELECT 1 FROM loja_config LIMIT 1);

-- 10. Criar função para atualizar timestamp
CREATE OR REPLACE FUNCTION update_loja_config_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 11. Criar trigger para atualizar timestamp automaticamente
DROP TRIGGER IF EXISTS trigger_update_loja_config_timestamp ON loja_config;
CREATE TRIGGER trigger_update_loja_config_timestamp
    BEFORE UPDATE ON loja_config
    FOR EACH ROW
    EXECUTE FUNCTION update_loja_config_timestamp();

-- ============================================
-- STORAGE BUCKET
-- ============================================
-- Execute no Supabase Dashboard > Storage > New Bucket:
-- Nome: loja-config
-- Public: Yes
-- 
-- Crie as pastas:
-- - logos
-- - favicons
-- - banners

-- ============================================
-- VERIFICAR CRIAÇÃO
-- ============================================
SELECT 
    column_name, 
    data_type, 
    column_default,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'loja_config'
ORDER BY ordinal_position;

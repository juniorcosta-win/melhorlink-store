-- ============================================
-- CicloPet - Tabela de Configurações da Loja
-- ============================================
-- Este script cria a tabela e bucket para personalização completa da loja
-- Execute no SQL Editor do Supabase

-- 1. Criar tabela de configurações
CREATE TABLE IF NOT EXISTS configuracoes_loja (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome_loja TEXT DEFAULT 'CicloPet',
    slogan TEXT DEFAULT 'Tudo para o seu pet com amor e carinho',
    logo_url TEXT DEFAULT NULL,
    favicon_url TEXT DEFAULT NULL,
    banner_principal_url TEXT DEFAULT NULL,
    banner_secundario_url TEXT DEFAULT NULL,
    cor_primaria TEXT DEFAULT '#4CAF50',
    cor_secundaria TEXT DEFAULT '#2E7D32',
    cor_texto TEXT DEFAULT '#333333',
    cor_fundo TEXT DEFAULT '#FFFFFF',
    email_contato TEXT DEFAULT NULL,
    telefone_contato TEXT DEFAULT NULL,
    whatsapp TEXT DEFAULT NULL,
    endereco TEXT DEFAULT NULL,
    instagram_url TEXT DEFAULT NULL,
    facebook_url TEXT DEFAULT NULL,
    twitter_url TEXT DEFAULT NULL,
    youtube_url TEXT DEFAULT NULL,
    texto_rodape TEXT DEFAULT NULL,
    meta_description TEXT DEFAULT NULL,
    meta_keywords TEXT DEFAULT NULL,
    google_analytics_id TEXT DEFAULT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Adicionar comentários
COMMENT ON TABLE configuracoes_loja IS 'Configurações de personalização da loja virtual';
COMMENT ON COLUMN configuracoes_loja.nome_loja IS 'Nome da loja exibido no header e título';
COMMENT ON COLUMN configuracoes_loja.slogan IS 'Slogan/tagline da loja';
COMMENT ON COLUMN configuracoes_loja.logo_url IS 'URL da logo (armazenada no Supabase Storage)';
COMMENT ON COLUMN configuracoes_loja.favicon_url IS 'URL do favicon';
COMMENT ON COLUMN configuracoes_loja.banner_principal_url IS 'URL do banner principal da home';
COMMENT ON COLUMN configuracoes_loja.banner_secundario_url IS 'URL do banner secundário';
COMMENT ON COLUMN configuracoes_loja.cor_primaria IS 'Cor primária da marca (hex)';
COMMENT ON COLUMN configuracoes_loja.cor_secundaria IS 'Cor secundária da marca (hex)';
COMMENT ON COLUMN configuracoes_loja.cor_texto IS 'Cor do texto principal (hex)';

-- 3. Habilitar RLS (Row Level Security)
ALTER TABLE configuracoes_loja ENABLE ROW LEVEL SECURITY;

-- 4. Política para leitura pública
CREATE POLICY "Configurações são públicas para leitura" 
ON configuracoes_loja 
FOR SELECT 
USING (true);

-- 5. Política para atualização (apenas autenticados ou anônimos para simplificar)
CREATE POLICY "Permitir update de configurações" 
ON configuracoes_loja 
FOR UPDATE 
USING (true);

-- 6. Política para insert (caso não exista registro)
CREATE POLICY "Permitir insert de configurações" 
ON configuracoes_loja 
FOR INSERT 
WITH CHECK (true);

-- 7. Inserir configuração padrão se não existir
INSERT INTO configuracoes_loja (
    nome_loja, 
    slogan, 
    cor_primaria, 
    cor_secundaria, 
    cor_texto
) 
SELECT 
    'CicloPet', 
    'Tudo para o seu pet com amor e carinho',
    '#4CAF50',
    '#2E7D32',
    '#333333'
WHERE NOT EXISTS (SELECT 1 FROM configuracoes_loja);

-- 8. Criar função para atualizar timestamp
CREATE OR REPLACE FUNCTION update_configuracoes_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 9. Criar trigger para atualizar timestamp automaticamente
DROP TRIGGER IF EXISTS trigger_update_configuracoes_timestamp ON configuracoes_loja;
CREATE TRIGGER trigger_update_configuracoes_timestamp
    BEFORE UPDATE ON configuracoes_loja
    FOR EACH ROW
    EXECUTE FUNCTION update_configuracoes_timestamp();

-- ============================================
-- STORAGE BUCKET
-- ============================================
-- Execute no Supabase Dashboard > Storage > New Bucket:
-- Nome: configuracoes
-- Public: Yes
-- 
-- Ou via SQL (se disponível):
-- INSERT INTO storage.buckets (id, name, public) 
-- VALUES ('configuracoes', 'configuracoes', true)
-- ON CONFLICT (id) DO NOTHING;

-- ============================================
-- VERIFICAR CRIAÇÃO
-- ============================================
SELECT 
    column_name, 
    data_type, 
    column_default,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'configuracoes_loja'
ORDER BY ordinal_position;

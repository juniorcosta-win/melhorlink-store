-- =============================================
-- CicloPet - Tabela de Clientes
-- Execute este SQL no Supabase SQL Editor
-- =============================================

-- =============================================
-- OPÇÃO 1: Se a tabela NÃO existe ainda
-- =============================================
/*
CREATE TABLE IF NOT EXISTS clientes (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nome TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    telefone TEXT,
    cpf TEXT,
    newsletter BOOLEAN DEFAULT false,
    ativo BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
*/

-- =============================================
-- OPÇÃO 2: Se a tabela JÁ EXISTE - Adicionar colunas faltantes
-- Execute este bloco se receber erro de coluna não existente
-- =============================================

-- Adicionar coluna newsletter se não existir
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'clientes' AND column_name = 'newsletter') THEN
        ALTER TABLE clientes ADD COLUMN newsletter BOOLEAN DEFAULT false;
        RAISE NOTICE 'Coluna newsletter adicionada';
    END IF;
END $$;

-- Adicionar coluna ativo se não existir
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'clientes' AND column_name = 'ativo') THEN
        ALTER TABLE clientes ADD COLUMN ativo BOOLEAN DEFAULT true;
        RAISE NOTICE 'Coluna ativo adicionada';
    END IF;
END $$;

-- Adicionar coluna updated_at se não existir
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'clientes' AND column_name = 'updated_at') THEN
        ALTER TABLE clientes ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
        RAISE NOTICE 'Coluna updated_at adicionada';
    END IF;
END $$;

-- Adicionar coluna cpf se não existir
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'clientes' AND column_name = 'cpf') THEN
        ALTER TABLE clientes ADD COLUMN cpf TEXT;
        RAISE NOTICE 'Coluna cpf adicionada';
    END IF;
END $$;

-- 2. Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_clientes_email ON clientes(email);
CREATE INDEX IF NOT EXISTS idx_clientes_cpf ON clientes(cpf) WHERE cpf IS NOT NULL;

-- 3. Habilitar Row Level Security (RLS)
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;

-- 4. Política: Usuários podem ler seus próprios dados
CREATE POLICY "Users can view own data"
ON clientes FOR SELECT
USING (auth.uid() = id);

-- 5. Política: Usuários podem inserir seus próprios dados
CREATE POLICY "Users can insert own data"
ON clientes FOR INSERT
WITH CHECK (auth.uid() = id);

-- 6. Política: Usuários podem atualizar seus próprios dados
CREATE POLICY "Users can update own data"
ON clientes FOR UPDATE
USING (auth.uid() = id);

-- 7. Política: Admin pode ver todos os clientes (opcional - para painel admin)
-- Descomente se precisar de acesso admin
-- CREATE POLICY "Admin can view all clients"
-- ON clientes FOR SELECT
-- USING (
--     EXISTS (
--         SELECT 1 FROM auth.users
--         WHERE auth.users.id = auth.uid()
--         AND auth.users.raw_user_meta_data->>'role' = 'admin'
--     )
-- );

-- 8. Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 9. Trigger para atualizar updated_at
DROP TRIGGER IF EXISTS update_clientes_updated_at ON clientes;
CREATE TRIGGER update_clientes_updated_at
    BEFORE UPDATE ON clientes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 10. Comentários na tabela
COMMENT ON TABLE clientes IS 'Tabela de clientes da loja CicloPet';
COMMENT ON COLUMN clientes.id IS 'ID do usuário (referência ao auth.users)';
COMMENT ON COLUMN clientes.nome IS 'Nome completo do cliente';
COMMENT ON COLUMN clientes.email IS 'Email do cliente (único)';
COMMENT ON COLUMN clientes.telefone IS 'Telefone do cliente (opcional)';
COMMENT ON COLUMN clientes.cpf IS 'CPF do cliente (opcional, apenas números)';
COMMENT ON COLUMN clientes.newsletter IS 'Se o cliente aceitou receber newsletter';
COMMENT ON COLUMN clientes.ativo IS 'Se a conta do cliente está ativa';

-- =============================================
-- VERIFICAÇÃO: Execute após criar a tabela
-- =============================================

-- Ver estrutura da tabela
-- SELECT column_name, data_type, is_nullable 
-- FROM information_schema.columns 
-- WHERE table_name = 'clientes';

-- Ver políticas RLS
-- SELECT * FROM pg_policies WHERE tablename = 'clientes';

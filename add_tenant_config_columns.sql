-- Adiciona as colunas de configuração do aplicativo e da vitrine
ALTER TABLE tenants 
ADD COLUMN IF NOT EXISTS app_titulo TEXT,
ADD COLUMN IF NOT EXISTS app_icone_url TEXT,
ADD COLUMN IF NOT EXISTS loja_subtitulo TEXT;

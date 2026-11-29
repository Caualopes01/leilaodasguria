ALTER TABLE public.loja_produtos
  ADD COLUMN IF NOT EXISTS variacoes_vendidas_fora JSONB NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(variacoes_vendidas_fora) = 'array');

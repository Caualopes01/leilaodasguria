BEGIN;

ALTER TABLE public.loja_produtos
  ADD COLUMN IF NOT EXISTS cores_por_tamanho JSONB NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(cores_por_tamanho) = 'array');

ALTER TABLE public.pedido_itens
  ADD COLUMN IF NOT EXISTS cor TEXT;

COMMIT;

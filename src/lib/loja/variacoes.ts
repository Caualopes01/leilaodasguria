import type { CoresPorTamanho } from '@/lib/loja-types'

export function coresDoTamanho(
  variacoes: CoresPorTamanho[] | undefined,
  tamanho: string | null,
): string[] {
  return variacoes?.find(variacao => variacao.tamanho === tamanho)?.cores ?? []
}

export function detalhesVariacao({ tamanho, cor }: { tamanho?: string | null; cor?: string | null }) {
  return [tamanho && `Tam. ${tamanho}`, cor && `Cor: ${cor}`].filter(Boolean).join(' · ')
}

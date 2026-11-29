import type { CoresPorTamanho, LojaProduto, LojaVariacao } from '@/lib/loja-types'

export function coresDoTamanho(
  variacoes: CoresPorTamanho[] | undefined,
  tamanho: string | null,
): string[] {
  return variacoes?.find(variacao => variacao.tamanho === tamanho)?.cores ?? []
}

export function detalhesVariacao({ tamanho, cor }: { tamanho?: string | null; cor?: string | null }) {
  return [tamanho && `Tam. ${tamanho}`, cor && `Cor: ${cor}`].filter(Boolean).join(' · ')
}

type ProdutoComVariacoes = Pick<LojaProduto, 'tamanhos' | 'cores_por_tamanho' | 'variacoes_vendidas_fora'>

export function listarVariacoes(produto: ProdutoComVariacoes): LojaVariacao[] {
  const tamanhos = produto.tamanhos?.length ? produto.tamanhos : [null]
  return tamanhos.flatMap(tamanho => {
    const cores = coresDoTamanho(produto.cores_por_tamanho, tamanho)
    return (cores.length ? cores : [null]).map(cor => ({ tamanho, cor }))
  })
}

export function mesmaVariacao(primeira: LojaVariacao, segunda: LojaVariacao): boolean {
  return primeira.tamanho === segunda.tamanho && primeira.cor === segunda.cor
}

export function variacaoVendidaFora(produto: ProdutoComVariacoes, variacao: LojaVariacao): boolean {
  return produto.variacoes_vendidas_fora?.some(vendida => mesmaVariacao(vendida, variacao)) ?? false
}

export function variacoesDisponiveis(produto: ProdutoComVariacoes): LojaVariacao[] {
  return listarVariacoes(produto).filter(variacao => !variacaoVendidaFora(produto, variacao))
}

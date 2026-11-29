import { useId } from 'react'
import { ChevronDown } from 'lucide-react'
import type { LojaProduto, LojaVariacao } from '@/lib/loja-types'
import { detalhesVariacao, listarVariacoes, variacaoVendidaFora } from '@/lib/loja/variacoes'

export default function LojaVendaFora({ produto, atualizando, onAlterar }: {
  produto: LojaProduto
  atualizando: boolean
  onAlterar: (variacao: LojaVariacao, marcarVenda: boolean) => void
}) {
  const titulo = useId()
  const variacoes = listarVariacoes(produto)
  const vendidas = variacoes.filter(variacao => variacaoVendidaFora(produto, variacao)).length

  return (
    <details className="w-full rounded-xl border border-gray-100 bg-gray-50/70">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 px-3 py-2 font-semibold text-gray-700 [&::-webkit-details-marker]:hidden">
        <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span id={titulo}>Venda fora do site</span>
        {vendidas > 0 && (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-800">
            {vendidas === variacoes.length ? 'Vendido fora' : `${vendidas} de ${variacoes.length} vendidas`}
          </span>
        )}
      </summary>

      <ul aria-labelledby={titulo} className="divide-y divide-gray-100 border-t border-gray-100 px-3">
        {variacoes.map(variacao => {
          const vendida = variacaoVendidaFora(produto, variacao)
          const nome = detalhesVariacao(variacao) || 'Peça única'
          return (
            <li key={JSON.stringify(variacao)} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <div className="min-w-0 break-words">
                <p className="font-medium text-gray-800">{nome}</p>
                <p className={vendida ? 'text-amber-800' : 'text-gray-500'}>{vendida ? 'Vendida fora' : 'Disponível'}</p>
              </div>
              <button
                type="button"
                disabled={atualizando}
                aria-label={`${vendida ? 'Voltar à venda' : 'Marcar como vendida'}: ${nome}`}
                onClick={() => onAlterar(variacao, !vendida)}
                className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-semibold text-gray-700 hover:border-rosa-200 hover:text-rosa-700 disabled:opacity-50"
              >
                {vendida ? 'Voltar à venda' : 'Marcar como vendida'}
              </button>
            </li>
          )
        })}
      </ul>
    </details>
  )
}

import { useId, useState } from 'react'
import { Plus, X } from 'lucide-react'

export default function LojaCoresInput({ tamanho, cores, onChange }: {
  tamanho: string | null
  cores: string[]
  onChange: (cores: string[]) => void
}) {
  const id = useId()
  const [novaCor, setNovaCor] = useState('')
  const corLimpa = novaCor.trim().replace(/\s+/g, ' ')
  const duplicada = cores.some(cor => cor.toLocaleLowerCase('pt-BR') === corLimpa.toLocaleLowerCase('pt-BR'))

  function adicionar() {
    if (corLimpa && !duplicada) {
      onChange([...cores, corLimpa])
      setNovaCor('')
    }
  }

  return (
    <div className="space-y-2 rounded-xl border border-gray-100 p-3">
      <label htmlFor={id} className="block text-sm font-semibold text-gray-700">
        {tamanho ? `Cores do tamanho ${tamanho}` : 'Cores sem variação de tamanho'}
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          type="text"
          value={novaCor}
          maxLength={50}
          onChange={event => setNovaCor(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              event.preventDefault()
              adicionar()
            }
          }}
          placeholder="Ex. Branca"
          className="min-w-0 flex-1 rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-rosa-500 focus:outline-none focus:ring-2 focus:ring-rosa-500/20"
        />
        <button
          type="button"
          onClick={adicionar}
          disabled={!corLimpa || duplicada}
          className="flex shrink-0 items-center gap-1 rounded-xl bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-200 disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Adicionar cor
        </button>
      </div>
      {cores.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {cores.map(cor => (
            <li key={cor} className="inline-flex items-center gap-1 rounded-lg bg-rosa-50 px-2 py-1 text-xs font-medium text-rosa-700">
              {cor}
              <button
                type="button"
                onClick={() => onChange(cores.filter(item => item !== cor))}
                aria-label={`Remover cor ${cor}`}
                className="rounded p-1 hover:bg-rosa-100"
              >
                <X className="h-3 w-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

import type { ReactNode } from 'react'
import { Package } from 'lucide-react'

export default function AdminProdutoCard({ titulo, foto, children, actions }: {
  titulo: string
  foto?: string
  children: ReactNode
  actions: ReactNode
}) {
  return (
    <article className="min-w-0 rounded-2xl border border-gray-100 bg-white p-3 transition-shadow hover:shadow-sm sm:p-4">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 sm:gap-4">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl bg-gray-100 sm:h-20 sm:w-20">
          {foto ? (
            <img src={foto} alt={titulo} loading="lazy" className="h-full w-full object-cover" />
          ) : (
            <Package className="h-6 w-6 text-gray-400" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 break-words">{children}</div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-end gap-1 border-t border-gray-100 pt-2 text-xs">
        {actions}
      </div>
    </article>
  )
}

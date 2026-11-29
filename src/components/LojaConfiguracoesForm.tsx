'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Save } from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase'
import type { Tenant } from '@/lib/tenant'

export default function LojaConfiguracoesForm({ tenant }: { tenant: Pick<Tenant, 'id' | 'loja_subtitulo'> }) {
  const router = useRouter()
  const [subtitulo, setSubtitulo] = useState(tenant.loja_subtitulo ?? '')
  const [saving, setSaving] = useState(false)

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      const { data, error } = await createClient()
        .from('tenants')
        .update({ loja_subtitulo: subtitulo.trim() || null })
        .eq('id', tenant.id)
        .select('id')
        .single()

      if (error || !data) {
        toast.error(error?.message.includes('loja_subtitulo')
          ? 'Ative a coluna loja_subtitulo no Supabase para salvar o subtítulo.'
          : 'Não foi possível salvar as configurações da Loja Online.')
        return
      }

      toast.success('Configurações da Loja Online salvas!')
      router.refresh()
    } catch {
      toast.error('Não foi possível salvar as configurações da Loja Online.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Vitrine da loja</h2>
        <div className="space-y-2">
          <label htmlFor="loja-subtitulo" className="block text-sm font-medium text-gray-700">Subtítulo do catálogo</label>
          <input
            id="loja-subtitulo"
            type="text"
            value={subtitulo}
            onChange={event => setSubtitulo(event.target.value)}
            aria-describedby="loja-subtitulo-ajuda"
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rosa-500/20 focus:border-rosa-500 transition-colors"
            placeholder="Catálogo & Venda Direta"
          />
          <p id="loja-subtitulo-ajuda" className="text-xs text-gray-500">Aparece abaixo do nome da loja na vitrine.</p>
        </div>
      </section>

      <div className="pt-6 border-t border-gray-100 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-rosa-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-rosa-700 focus:outline-none focus:ring-4 focus:ring-rosa-500/20 transition-all disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          Salvar configurações
        </button>
      </div>
    </form>
  )
}

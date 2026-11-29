import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import ConfiguracoesForm from '@/components/ConfiguracoesForm'
import LojaConfiguracoesForm from '@/components/LojaConfiguracoesForm'
import { LOJA_TENANT_SLUG } from '@/lib/loja-types'

export default async function AdminConfiguracoes({ tenantSlug, area }: {
  tenantSlug: string
  area: 'leilao' | 'loja'
}) {
  const isLoja = area === 'loja'
  if (isLoja && tenantSlug !== LOJA_TENANT_SLUG) notFound()

  const cookieStore = cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
      },
    }
  )

  const { data: tenant } = await supabase
    .from('tenants')
    .select('*')
    .eq('slug', tenantSlug)
    .single()

  if (!tenant) {
    redirect('/')
  }

  return (
    <div className="max-w-3xl mx-auto py-8">
      <h1 className="text-2xl font-bold font-display text-gray-800 mb-6">
        {isLoja ? 'Configurações da Loja Online' : 'Configurações do Leilão'}
      </h1>
      {isLoja ? <LojaConfiguracoesForm tenant={tenant} /> : (
        <ConfiguracoesForm tenant={tenant} hasLojaOnline={tenantSlug === LOJA_TENANT_SLUG} />
      )}
    </div>
  )
}

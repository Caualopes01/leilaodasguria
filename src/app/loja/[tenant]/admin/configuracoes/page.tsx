import AdminConfiguracoes from '@/components/AdminConfiguracoes'

export const dynamic = 'force-dynamic'

export default function ConfiguracoesPage({ params }: { params: { tenant: string } }) {
  return <AdminConfiguracoes tenantSlug={params.tenant} area="leilao" />
}

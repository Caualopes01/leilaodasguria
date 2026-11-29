import { describe, it, expect } from './test-utils'
import { validarPayloadPedido } from '@/lib/loja/validarPedido'
import { LojaProduto } from '@/lib/loja-types'

const mockProdutos: LojaProduto[] = [
  {
    id: 'prod-1',
    tenant_id: 'tenant-1',
    categoria_id: null,
    slug: 'vestido-floral',
    titulo: 'Vestido Floral',
    descricao: null,
    preco: 100,
    preco_promocional: 80,
    tamanhos: ['P', 'M'],
    imagens: ['https://exemplo.com/foto.jpg'],
    destaque: false,
    publicado: true,
    criado_em: '2026-01-01',
    atualizado_em: '2026-01-01',
  },
  {
    id: 'prod-2',
    tenant_id: 'tenant-1',
    categoria_id: null,
    slug: 'blusa',
    titulo: 'Blusa Básica',
    descricao: null,
    preco: 50,
    preco_promocional: null,
    tamanhos: [],
    imagens: [],
    destaque: false,
    publicado: true,
    criado_em: '2026-01-01',
    atualizado_em: '2026-01-01',
  },
]

describe('Validação do Pedido no Backend', () => {
  it('valida com sucesso e calcula preço pelo banco (usando promocional quando aplicável)', () => {
    const payload = {
      cliente_nome: 'Ana',
      cliente_whatsapp: '5551988887777',
      observacao: 'teste',
      itens: [
        { produtoId: 'prod-1', tamanho: 'M', quantidade: 2 },
        { produtoId: 'prod-2', tamanho: null, quantidade: 1 },
      ],
    }

    const res = validarPayloadPedido(payload, mockProdutos)
    expect(res.valido).toBe(true)
    // 2 * 80 + 1 * 50 = 210
    expect(res.totalCalculado).toBe(210)
    expect(res.itensProcessados?.length).toBe(2)
  })

  it('rejeita se nome for curto ou whatsapp inválido', () => {
    const payloadNomeInvalido = {
      cliente_nome: 'A',
      cliente_whatsapp: '5551988887777',
      itens: [{ produtoId: 'prod-1', tamanho: 'P', quantidade: 1 }],
    }
    expect(validarPayloadPedido(payloadNomeInvalido, mockProdutos).valido).toBe(false)

    const payloadWhatsInvalido = {
      cliente_nome: 'Ana',
      cliente_whatsapp: '123',
      itens: [{ produtoId: 'prod-1', tamanho: 'P', quantidade: 1 }],
    }
    expect(validarPayloadPedido(payloadWhatsInvalido, mockProdutos).valido).toBe(false)
  })

  it('rejeita se o tamanho escolhido não existir no produto', () => {
    const payloadTamanhoErrado = {
      cliente_nome: 'Ana',
      cliente_whatsapp: '5551988887777',
      itens: [{ produtoId: 'prod-1', tamanho: 'GG', quantidade: 1 }],
    }
    const res = validarPayloadPedido(payloadTamanhoErrado, mockProdutos)
    expect(res.valido).toBe(false)
    expect(res.erro).toContain('Tamanho GG inválido')
  })

  it('valida a cor por tamanho e admite tamanho sem cor cadastrada', () => {
    const produto = {
      ...mockProdutos[0],
      tamanhos: ['P', 'M', 'G'],
      cores_por_tamanho: [
        { tamanho: 'M', cores: ['Branca'] },
        { tamanho: 'G', cores: ['Rosa', 'Preta'] },
      ],
    }
    const validar = (tamanho: string, cor?: string) => validarPayloadPedido({
      cliente_nome: 'Ana',
      cliente_whatsapp: '5551988887777',
      itens: [{ produtoId: produto.id, tamanho, cor, quantidade: 1 }],
    }, [produto])

    expect(validar('M', 'Branca').itensProcessados?.[0].cor).toBe('Branca')
    expect(validar('G', 'Rosa').valido).toBe(true)
    expect(validar('M', 'Rosa').valido).toBe(false)
    expect(validar('G').valido).toBe(false)
    expect(validar('P').itensProcessados?.[0].cor).toBeNull()
    expect(validar('P', 'Branca').valido).toBe(false)
  })

  it('valida cores de um produto sem tamanhos', () => {
    const produto = { ...mockProdutos[1], cores_por_tamanho: [{ tamanho: null, cores: ['Azul'] }] }
    const resposta = validarPayloadPedido({
      cliente_nome: 'Ana',
      cliente_whatsapp: '5551988887777',
      itens: [{ produtoId: produto.id, cor: 'Azul', quantidade: 1 }],
    }, [produto])

    expect(resposta.itensProcessados?.[0].tamanho).toBeNull()
    expect(resposta.itensProcessados?.[0].cor).toBe('Azul')
  })

  it('bloqueia a combinação vendida fora e mantém as demais compráveis', () => {
    const produto = {
      ...mockProdutos[0],
      cores_por_tamanho: [
        { tamanho: 'P', cores: ['Rosa', 'Branca'] },
        { tamanho: 'M', cores: ['Rosa'] },
      ],
      variacoes_vendidas_fora: [{ tamanho: 'P', cor: 'Rosa' }],
    }
    const pedido = { cliente_nome: 'Ana', cliente_whatsapp: '5551988887777' }
    const validar = (tamanho: string, cor: string) => validarPayloadPedido({
      ...pedido,
      itens: [{ produtoId: produto.id, tamanho, cor, quantidade: 1 }],
    }, [produto])

    expect(validar('P', 'Rosa').erro).toContain('vendido fora do site')
    expect(validar('P', 'Branca').valido).toBe(true)
    expect(validar('M', 'Rosa').valido).toBe(true)
  })

  it('bloqueia peça única vendida fora mesmo que a cliente já tenha na sacola', () => {
    for (const tamanho of [null, 'Único']) {
      const produto = {
        ...mockProdutos[1],
        tamanhos: tamanho ? [tamanho] : [],
        variacoes_vendidas_fora: [{ tamanho, cor: null }],
      }
      const resposta = validarPayloadPedido({
        cliente_nome: 'Ana',
        cliente_whatsapp: '5551988887777',
        itens: [{ produtoId: produto.id, tamanho, quantidade: 1 }],
      }, [produto])

      expect(resposta.valido).toBe(false)
      expect(resposta.erro).toContain('vendido fora do site')
    }
  })
})

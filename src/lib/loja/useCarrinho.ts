'use client'

import { useState, useEffect } from 'react'
import { CarrinhoItem, LOJA_TENANT_SLUG } from '@/lib/loja-types'

const STORAGE_KEY = `loja_carrinho_${LOJA_TENANT_SLUG}`
const SYNC_EVENT = `loja_carrinho_sync_${LOJA_TENANT_SLUG}`

type VariacaoCarrinho = Pick<CarrinhoItem, 'produtoId' | 'tamanho' | 'cor'>

function mesmaVariacao(item: VariacaoCarrinho, outro: VariacaoCarrinho) {
  return item.produtoId === outro.produtoId &&
    item.tamanho === outro.tamanho &&
    (item.cor ?? null) === (outro.cor ?? null)
}

export function useCarrinho() {
  const [itens, setItens] = useState<CarrinhoItem[]>([])
  const [carregado, setCarregado] = useState(false)

  function carregarDoStorage() {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      setItens(data ? JSON.parse(data) : [])
    } catch {
      setItens([])
    }
  }

  useEffect(() => {
    carregarDoStorage()
    setCarregado(true)

    function handleSync() {
      carregarDoStorage()
    }

    window.addEventListener(SYNC_EVENT, handleSync)
    window.addEventListener('storage', handleSync)
    return () => {
      window.removeEventListener(SYNC_EVENT, handleSync)
      window.removeEventListener('storage', handleSync)
    }
  }, [])

  function salvar(novosItens: CarrinhoItem[]) {
    setItens(novosItens)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(novosItens))
      window.dispatchEvent(new Event(SYNC_EVENT))
    } catch (e) {
      console.error('Erro ao salvar carrinho no localStorage:', e)
    }
  }

  function adicionarItem(item: Omit<CarrinhoItem, 'quantidade'> & { quantidade?: number }) {
    const quantidade = item.quantidade || 1
    const variacao = { ...item, tamanho: item.tamanho || null, cor: item.cor || null }
    const existente = itens.find(it => mesmaVariacao(it, variacao))

    if (existente) {
      atualizarQuantidade(variacao, existente.quantidade + quantidade)
    } else {
      salvar([...itens, { ...variacao, quantidade: Math.min(20, quantidade) }])
    }
  }

  function removerItem(variacao: VariacaoCarrinho) {
    salvar(itens.filter(item => !mesmaVariacao(item, variacao)))
  }

  function atualizarQuantidade(variacao: VariacaoCarrinho, novaQuantidade: number) {
    if (novaQuantidade <= 0) {
      removerItem(variacao)
      return
    }
    salvar(itens.map(item => mesmaVariacao(item, variacao)
      ? { ...item, quantidade: Math.min(20, novaQuantidade) }
      : item
    ))
  }

  function limparCarrinho() {
    salvar([])
  }

  const totalItens = itens.reduce((acc, it) => acc + it.quantidade, 0)
  const totalValor = itens.reduce((acc, it) => acc + it.precoUnitario * it.quantidade, 0)

  return {
    itens,
    carregado,
    adicionarItem,
    removerItem,
    atualizarQuantidade,
    limparCarrinho,
    totalItens,
    totalValor: Number(totalValor.toFixed(2)),
  }
}

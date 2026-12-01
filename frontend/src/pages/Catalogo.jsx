import { useState, useEffect } from 'react'
import '../styles/Catalogo.css'

const API = 'http://127.0.0.1:8000/api'

function IconSearch() {
  return (
    <svg viewBox="0 0 24 24" className="catalogo-search-icon" aria-hidden="true">
      <circle
        cx="11"
        cy="11"
        r="7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M16.5 16.5L21 21"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function Catalogo({
  onConfirmarRota,
  token,
  onSair,
  onCadastrarProduto,
  atualizarProdutos
}) {
  const [produtos, setProdutos] = useState([])
  const [busca, setBusca] = useState('')
  const [selecionados, setSelecionados] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [confirmarAberto, setConfirmarAberto] = useState(false)

  // Estados do modal de edição
  const [produtoEditando, setProdutoEditando] = useState(null)
  const [nomeEditado, setNomeEditado] = useState('')
  const [quantidadeEditada, setQuantidadeEditada] = useState('')
  const [estanteEditada, setEstanteEditada] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erroEdicao, setErroEdicao] = useState('')

  // Estados do modal de exclusão
  const [modalExclusao, setModalExclusao] = useState(false)
  const [produtoParaExcluir, setProdutoParaExcluir] = useState(null)
  const [excluindo, setExcluindo] = useState(false)

  // Mensagem personalizada dentro do sistema
  const [mensagem, setMensagem] = useState('')
  const [tipoMensagem, setTipoMensagem] = useState('')

  function mostrarMensagem(texto, tipo = 'sucesso') {
    setMensagem(texto)
    setTipoMensagem(tipo)
  }

  function limparMensagem() {
    setMensagem('')
    setTipoMensagem('')
  }

  async function handleSair() {
    try {
      await fetch(`${API}/logout`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`
        }
      })
    } catch (erro) {
      console.error('Não foi possível encerrar a sessão no servidor.')
    } finally {
      onSair?.()
    }
  }

  async function buscarProdutos() {
    try {
      setCarregando(true)
      setErro('')

      const response = await fetch(`${API}/produtos`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`
        }
      })

      if (response.status === 401) {
        onSair?.()
        throw new Error('Sua sessão expirou. Faça login novamente.')
      }

      if (!response.ok) {
        throw new Error('Erro ao buscar produtos.')
      }

      const dados = await response.json()
      setProdutos(dados)

      setSelecionados((atual) =>
        atual.filter((id) =>
          dados.some((produto) => String(produto.id) === String(id))
        )
      )

    } catch (erro) {
      setErro(erro.message || 'Não foi possível carregar os produtos.')
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    if (token) {
      buscarProdutos()
    } else {
      setErro('Usuário não autenticado.')
      setCarregando(false)
    }
  }, [token, atualizarProdutos])

  const produtosFiltrados = produtos.filter((produto) => {
    const pesquisa = busca.trim().toLowerCase()
    const nomeProduto = (produto.nome || '').toLowerCase()

    const codigoEstante = (
      produto.estante?.codigo || produto.estante_id || ''
    ).toString().toLowerCase()

    return (
      nomeProduto.includes(pesquisa) ||
      codigoEstante.includes(pesquisa)
    )
  })

  function alternarProduto(id) {
    setSelecionados((atual) =>
      atual.some((item) => String(item) === String(id))
        ? atual.filter((item) => String(item) !== String(id))
        : [...atual, id]
    )
  }

  // Abrir modal para editar
  function abrirEdicao(produto) {
    limparMensagem()
    setErroEdicao('')

    setProdutoEditando(produto)
    setNomeEditado(produto.nome || '')
    setQuantidadeEditada(produto.quantidade || '')
    setEstanteEditada(produto.estante?.codigo || '')
  }

  // Fechar modal de edição
  function fecharEdicao() {
    if (salvando) return

    setProdutoEditando(null)
    setNomeEditado('')
    setQuantidadeEditada('')
    setEstanteEditada('')
    setErroEdicao('')
  }

  // Atualizar produto
  async function atualizarProduto() {
    if (!nomeEditado.trim() || !estanteEditada.trim() || !quantidadeEditada) {
      setErroEdicao('Preencha todos os campos.')
      return
    }

    if (Number(quantidadeEditada) < 1) {
      setErroEdicao('A quantidade deve ser maior que zero.')
      return
    }

    const codigo = estanteEditada.trim().toUpperCase()

    try {
      setSalvando(true)
      setErroEdicao('')
      limparMensagem()

      const response = await fetch(`${API}/produtos/${produtoEditando.id}`, {
        method: 'PUT',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          nome: nomeEditado.trim(),
          quantidade: Number(quantidadeEditada),
          codigo_estante: codigo
        })
      })

      const dados = await response.json().catch(() => null)

      if (response.status === 401) {
        onSair?.()
        throw new Error('Sua sessão expirou. Faça login novamente.')
      }

      if (!response.ok) {
        const mensagemBackend =
          dados?.errors?.codigo_estante?.[0] ||
          dados?.errors?.estante?.[0] ||
          dados?.message ||
          dados?.mensagem ||
          ''

        const mensagemLower = String(mensagemBackend).toLowerCase()

        // Verifica se o erro é de estante ocupada
        const estanteOcupada =
          response.status === 409 ||
          mensagemLower.includes('ocupada') ||
          mensagemLower.includes('já possui') ||
          mensagemLower.includes('ja possui') ||
          mensagemLower.includes('already') ||
          mensagemLower.includes('estante')

        if (estanteOcupada) {
          setErroEdicao(
            `A estante ${codigo} já possui um produto cadastrado. Escolha outra estante para continuar.`
          )
          return
        }

        throw new Error(
          mensagemBackend || 'Não foi possível atualizar o produto.'
        )
      }

      fecharEdicao()
      await buscarProdutos()
      mostrarMensagem('Produto atualizado com sucesso!')

    } catch (erro) {
      setErroEdicao(erro.message || 'Erro ao atualizar produto.')
    } finally {
      setSalvando(false)
    }
  }

  // Abrir confirmação personalizada de exclusão
  function abrirModalExclusao(produto) {
    limparMensagem()
    setErroEdicao('')
    setProdutoParaExcluir(produto)
    setModalExclusao(true)
  }

  // Fechar confirmação de exclusão
  function fecharModalExclusao() {
    if (excluindo) return

    setModalExclusao(false)
    setProdutoParaExcluir(null)
  }

  // Confirmar exclusão do produto
  async function confirmarExclusao() {
    if (!produtoParaExcluir) return

    try {
      setExcluindo(true)

      const response = await fetch(`${API}/produtos/${produtoParaExcluir.id}`, {
        method: 'DELETE',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`
        }
      })

      const dados = await response.json().catch(() => null)

      if (response.status === 401) {
        onSair?.()
        throw new Error('Sua sessão expirou. Faça login novamente.')
      }

      if (!response.ok) {
        throw new Error(
          dados?.message ||
          dados?.mensagem ||
          'Não foi possível excluir o produto.'
        )
      }

      const nomeExcluido = produtoParaExcluir.nome

      setProdutos((atual) =>
        atual.filter((item) => String(item.id) !== String(produtoParaExcluir.id))
      )

      setSelecionados((atual) =>
        atual.filter((id) => String(id) !== String(produtoParaExcluir.id))
      )

      setModalExclusao(false)
      setProdutoParaExcluir(null)
      setProdutoEditando(null)

      mostrarMensagem(`Produto "${nomeExcluido}" excluído com sucesso!`)

    } catch (erro) {
      setModalExclusao(false)
      setProdutoParaExcluir(null)
      mostrarMensagem(erro.message || 'Erro ao excluir produto.', 'erro')
    } finally {
      setExcluindo(false)
    }
  }

  const produtosSelecionados = selecionados
    .map((id) => produtos.find((produto) => String(produto.id) === String(id)))
    .filter(Boolean)

  useEffect(() => {
    function fecharComEscape(event) {
      if (event.key === 'Escape') {
        setConfirmarAberto(false)

        if (!salvando && !excluindo) {
          setProdutoEditando(null)
          setErroEdicao('')
          setModalExclusao(false)
          setProdutoParaExcluir(null)
        }
      }
    }

    window.addEventListener('keydown', fecharComEscape)

    return () => window.removeEventListener('keydown', fecharComEscape)
  }, [salvando, excluindo])

  return (
    <div className="catalogo">

      <button
        type="button"
        className="catalogo-logout"
        onClick={handleSair}
      >
        Sair
      </button>

      <button
        type="button"
        className="catalogo-adicionar"
        onClick={onCadastrarProduto}
        title="Cadastrar novo produto"
      >
        +
      </button>

      <label className="catalogo-search">
        <IconSearch />

        <input
          type="search"
          placeholder="Pesquisar produto ou estante"
          value={busca}
          onChange={(event) => setBusca(event.target.value)}
        />
      </label>

      {/* Mensagem personalizada */}
      {mensagem && (
        <div className={`catalogo-mensagem catalogo-mensagem-${tipoMensagem}`}>
          <span>{mensagem}</span>

          <button
            type="button"
            onClick={limparMensagem}
            aria-label="Fechar mensagem"
          >
            ×
          </button>
        </div>
      )}

      <header className="catalogo-header">
        <h1>Catálogos de Produtos</h1>
        <p>Encontre o que você precisa de forma rápida</p>
      </header>

      {carregando && <p>Carregando produtos...</p>}

      {erro && <p>{erro}</p>}

      {!carregando && !erro && produtosFiltrados.length === 0 && (
        <p>Nenhum produto encontrado.</p>
      )}

      <section className="catalogo-grid">
        {!carregando && !erro && produtosFiltrados.map((produto) => {
          const ativo = selecionados.some(
            (id) => String(id) === String(produto.id)
          )

          return (
            <div
              key={produto.id}
              className={
                ativo
                  ? 'catalogo-card catalogo-card-ativo'
                  : 'catalogo-card'
              }
              onClick={() => alternarProduto(produto.id)}
              role="button"
              tabIndex={0}
              aria-pressed={ativo}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  alternarProduto(produto.id)
                }
              }}
            >
              <strong>{produto.nome}</strong>

              <span>Quantidade: {produto.quantidade}</span>

              <span>
                Estante: {produto.estante?.codigo || produto.estante_id}
              </span>

              <div className="catalogo-card-acoes">
                <button
                  type="button"
                  className="catalogo-editar"
                  title="Editar produto"
                  onClick={(event) => {
                    event.stopPropagation()
                    abrirEdicao(produto)
                  }}
                >
                  ✏️
                </button>

                <button
                  type="button"
                  className="catalogo-excluir"
                  title="Excluir produto"
                  onClick={(event) => {
                    event.stopPropagation()
                    abrirModalExclusao(produto)
                  }}
                >
                  🗑️
                </button>
              </div>
            </div>
          )
        })}
      </section>

      <button
        type="button"
        className="catalogo-rota"
        onClick={() => setConfirmarAberto(true)}
      >
        {selecionados.length > 1 ? (
          <span className="catalogo-rota-badge">
            {selecionados.length}
          </span>
        ) : null}

        Rota
      </button>

      {/* Modal de edição */}
      {produtoEditando && !modalExclusao && (
        <div
          className="catalogo-edicao-fundo"
          onClick={fecharEdicao}
        >
          <div
            className="catalogo-edicao-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="catalogo-edicao-titulo"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="catalogo-edicao-titulo">
              Editar Produto
            </h2>

            <label>
              Nome do produto
              <input
                type="text"
                value={nomeEditado}
                onChange={(event) => {
                  setNomeEditado(event.target.value)
                  setErroEdicao('')
                }}
              />
            </label>

            <label>
              Quantidade
              <input
                type="number"
                min="1"
                value={quantidadeEditada}
                onChange={(event) => {
                  setQuantidadeEditada(event.target.value)
                  setErroEdicao('')
                }}
              />
            </label>

            <label>
              Código da estante
              <input
                type="text"
                value={estanteEditada}
                onChange={(event) => {
                  setEstanteEditada(event.target.value.toUpperCase())
                  setErroEdicao('')
                }}
                placeholder="Ex: E01"
              />
            </label>

            {/* Mensagem de erro da edição */}
            {erroEdicao && (
              <div className="catalogo-erro-edicao">
                <span className="catalogo-erro-edicao-icone">!</span>

                <p>{erroEdicao}</p>
              </div>
            )}

            <div className="catalogo-edicao-acoes">
              <button
                type="button"
                className="catalogo-edicao-excluir"
                onClick={() => abrirModalExclusao(produtoEditando)}
                disabled={salvando}
              >
                Excluir
              </button>

              <button
                type="button"
                className="catalogo-edicao-cancelar"
                onClick={fecharEdicao}
                disabled={salvando}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="catalogo-edicao-atualizar"
                onClick={atualizarProduto}
                disabled={salvando}
              >
                {salvando ? 'Salvando...' : 'Atualizar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal personalizado de exclusão */}
      {modalExclusao && produtoParaExcluir && (
        <div
          className="catalogo-exclusao-fundo"
          onClick={fecharModalExclusao}
        >
          <div
            className="catalogo-exclusao-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="catalogo-exclusao-titulo"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="catalogo-exclusao-icone">
              !
            </div>

            <h2 id="catalogo-exclusao-titulo">
              Excluir produto?
            </h2>

            <p>
              Tem certeza que deseja excluir
              <strong> {produtoParaExcluir.nome} </strong>
              ?
            </p>

            <p className="catalogo-exclusao-aviso">
              Essa ação não poderá ser desfeita.
            </p>

            <div className="catalogo-exclusao-botoes">
              <button
                type="button"
                className="catalogo-exclusao-cancelar"
                onClick={fecharModalExclusao}
                disabled={excluindo}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="catalogo-exclusao-confirmar"
                onClick={confirmarExclusao}
                disabled={excluindo}
              >
                {excluindo ? 'Excluindo...' : 'Excluir produto'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmação de rota */}
      {confirmarAberto && (
        <div
          className="catalogo-modal-fundo"
          onClick={() => setConfirmarAberto(false)}
        >
          <div
            className="catalogo-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmar-rota-titulo"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="confirmar-rota-titulo">
              Confirmar Rota?
            </h2>

            {produtosSelecionados.length > 0 ? (
              <ul className="catalogo-modal-produtos">
                {produtosSelecionados.map((produto) => (
                  <li key={produto.id}>
                    {produto.nome} - {produto.estante?.codigo || produto.estante_id}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="catalogo-modal-vazio">
                Nenhum produto selecionado.
              </p>
            )}

            <div className="catalogo-modal-acoes">
              <button
                type="button"
                className="catalogo-modal-sim"
                onClick={() => {
                  if (produtosSelecionados.length === 0) return

                  setConfirmarAberto(false)
                  onConfirmarRota?.(produtosSelecionados)
                }}
              >
                Sim
              </button>

              <button
                type="button"
                className="catalogo-modal-nao"
                onClick={() => setConfirmarAberto(false)}
              >
                Não
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Catalogo
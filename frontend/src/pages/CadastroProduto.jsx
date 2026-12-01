
import { useState } from 'react'
import '../styles/CadastroProduto.css'

const API = 'http://127.0.0.1:8000/api'

function CadastroProduto({ token, onVoltar, onCadastrado, onSair }) {
  const [nome, setNome] = useState('')
  const [quantidade, setQuantidade] = useState('')
  const [codigoEstante, setCodigoEstante] = useState('')
  const [carregandoCadastro, setCarregandoCadastro] = useState(false)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()

    setErro('')
    setSucesso('')

    if (!nome.trim()) {
      setErro('Informe o nome do produto.')
      return
    }

    if (quantidade === '' || Number(quantidade) < 0) {
      setErro('Informe uma quantidade válida.')
      return
    }

    if (!codigoEstante.trim()) {
      setErro('Digite o código da estante.')
      return
    }

    setCarregandoCadastro(true)

    try {
      const response = await fetch(`${API}/produtos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          nome: nome.trim(),
          quantidade: Number(quantidade),
          codigo_estante: codigoEstante.trim().toUpperCase()
        })
      })

      const dados = await response.json().catch(() => null)

      if (response.status === 401) {
        onSair?.()
        throw new Error('Sua sessão expirou. Faça login novamente.')
      }

      if (!response.ok) {
        throw new Error(
          dados?.mensagem ||
          dados?.message ||
          'Não foi possível cadastrar o produto.'
        )
      }

      setSucesso('Produto cadastrado com sucesso!')
      setNome('')
      setQuantidade('')
      setCodigoEstante('')

      onCadastrado?.()

    } catch (erro) {
      setErro(erro.message || 'Erro ao conectar com o servidor.')
    } finally {
      setCarregandoCadastro(false)
    }
  }

  return (
    <main className="cadastro-produto">
      <header className="cadastro-produto-header">
        <h1>Cadastrar Produto</h1>
        <p>Adicione um produto ao estoque e defina sua posição.</p>
      </header>

      <form
        className="cadastro-produto-form"
        onSubmit={handleSubmit}
      >
        <label className="cadastro-produto-campo">
          Nome do produto
          <input
            type="text"
            value={nome}
            onChange={(event) => setNome(event.target.value)}
            placeholder="Digite o nome do produto"
            maxLength={255}
            required
          />
        </label>

        <label className="cadastro-produto-campo">
          Quantidade
          <input
            type="number"
            value={quantidade}
            onChange={(event) => setQuantidade(event.target.value)}
            placeholder="Digite a quantidade"
            min="0"
            step="1"
            required
          />
        </label>

        <label className="cadastro-produto-campo">
          Posição da estante
          <input
            type="text"
            value={codigoEstante}
            onChange={(event) =>
              setCodigoEstante(event.target.value.toUpperCase())
            }
            placeholder="Digite o código (ex: E01)"
            required
          />
        </label>

        {erro && (
          <p className="cadastro-produto-erro">
            {erro}
          </p>
        )}

        {sucesso && (
          <p className="cadastro-produto-sucesso">
            {sucesso}
          </p>
        )}

        <button
          type="submit"
          className="cadastro-produto-submit"
          disabled={carregandoCadastro}
        >
          {carregandoCadastro ? 'Cadastrando...' : 'Cadastrar Produto'}
        </button>

        <button
          type="button"
          className="cadastro-produto-voltar"
          onClick={onVoltar}
        >
          Voltar ao catálogo
        </button>
      </form>
    </main>
  )
}

export default CadastroProduto

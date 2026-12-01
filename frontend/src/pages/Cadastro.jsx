
import { useState } from 'react'
import '../styles/Login.css'
import logo from "../../img/logost.png"

const API = 'http://127.0.0.1:8000/api'

function Logo() {
  return (
    <div className="login-header">
      <img src={logo} alt="Stock Routes" className="login-logo" />
      <p className="login-description">
        Seu estoque, sempre no lugar certo.
      </p>
    </div>
  )
}

function IconMail() {
  return (
    <svg viewBox="0 0 24 24" className="login-icon" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  )
}

function IconLock() {
  return (
    <svg viewBox="0 0 24 24" className="login-icon" aria-hidden="true">
      <rect x="5" y="10" width="14" height="11" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8 10V8a4 4 0 0 1 8 0v2" fill="none" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  )
}

function Cadastro({ onVoltar }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmarSenha, setConfirmarSenha] = useState('')
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    setErro('')
    setSucesso('')

    if (senha !== confirmarSenha) {
      setErro('As senhas não são iguais.')
      return
    }

    setCarregando(true)

    try {
      const response = await fetch(`${API}/cadastro`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          email: email,
          password: senha,
          password_confirmation: confirmarSenha
        })
      })

      const dados = await response.json().catch(() => null)

      if (!response.ok) {
        if (dados?.errors) {
          const mensagens = Object.values(dados.errors).flat()
          throw new Error(mensagens[0])
        }

        throw new Error(
          dados?.mensagem ||
          dados?.message ||
          'Não foi possível realizar o cadastro.'
        )
      }

      setSucesso('Cadastro realizado com sucesso! Agora você pode entrar.')
      setEmail('')
      setSenha('')
      setConfirmarSenha('')

    } catch (erro) {
      setErro(
        erro.message || 'Erro ao conectar com o servidor.'
      )
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="login">

      <Logo />

      <section className="login-panel">
        <form className="login-form" onSubmit={handleSubmit}>
          <h2>Criar nova conta</h2>

          <label className="login-field">
            Email
            <span className="login-input">
              <IconMail />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                placeholder="Digite seu email"
                required
              />
            </span>
          </label>

          <label className="login-field">
            Senha
            <span className="login-input">
              <IconLock />
              <input
                type="password"
                value={senha}
                onChange={(event) => setSenha(event.target.value)}
                autoComplete="new-password"
                placeholder="Digite sua senha"
                required
                minLength={6}
              />
            </span>
          </label>

          <label className="login-field">
            Confirmar senha
            <span className="login-input">
              <IconLock />
              <input
                type="password"
                value={confirmarSenha}
                onChange={(event) => setConfirmarSenha(event.target.value)}
                autoComplete="new-password"
                placeholder="Confirme sua senha"
                required
                minLength={6}
              />
            </span>
          </label>

          {erro && (
            <p className="login-erro">
              {erro}
            </p>
          )}

          {sucesso && (
            <p className="login-sucesso">
              {sucesso}
            </p>
          )}

          <button
            type="submit"
            className="login-submit"
            disabled={carregando}
          >
            {carregando ? 'Cadastrando...' : 'Cadastrar'}
          </button>

          <p className="login-footer">
            Já possui uma conta?{' '}
            <button
              type="button"
              className="login-link"
              onClick={onVoltar}
            >
              Entrar
            </button>
          </p>

        </form>
      </section>
    </div>
  )
}

export default Cadastro

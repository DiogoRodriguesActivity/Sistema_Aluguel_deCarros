import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'

export default function Login() {
  const [login, setLogin] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const navigate = useNavigate()

  async function entrar(event) {
    event.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      const sessao = await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ login, senha }),
      })
      localStorage.setItem('token', sessao.token)
      localStorage.setItem('usuario', JSON.stringify(sessao))
      navigate('/painel', { replace: true })
    } catch (error) {
      setErro(error.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-intro">
        <span className="eyebrow">ALUGUEL DE CARROS</span>
        <h1>Seu próximo caminho começa aqui.</h1>
        <p>Gerencie seus pedidos e acompanhe cada etapa do aluguel em um só lugar.</p>
      </section>
      <section className="card auth-card">
        <h2>Bem-vindo de volta</h2>
        <p className="sub">Entre com seu e-mail e senha para continuar.</p>
        <form onSubmit={entrar}>
          <label>E-mail
            <input type="email" autoComplete="username" value={login}
              onChange={(event) => setLogin(event.target.value)} required />
          </label>
          <label>Senha
            <input type="password" autoComplete="current-password" value={senha}
              onChange={(event) => setSenha(event.target.value)} required />
          </label>
          {erro && <p className="erro" role="alert">{erro}</p>}
          <button type="submit" disabled={enviando}>{enviando ? 'Entrando...' : 'Entrar'}</button>
        </form>
        <p className="auth-footer">Ainda não tem cadastro? <Link to="/cadastro">Criar conta</Link></p>
      </section>
    </main>
  )
}

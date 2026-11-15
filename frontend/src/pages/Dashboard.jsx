import { useEffect, useState } from 'react'
import { api } from '../api.js'

const rotuloStatus = {
  CRIADO: 'Aguardando análise',
  EM_ANALISE: 'Em análise',
  APROVADO: 'Aprovado',
  REPROVADO: 'Não aprovado',
  CANCELADO: 'Cancelado',
}

function formatarData(data) {
  return new Date(data).toLocaleDateString('pt-BR')
}

async function buscarDadosPainel(agente, usuarioId) {
  const [automoveis, pedidos, cadastros] = await Promise.all([
    api('/api/automoveis'),
    api(agente ? '/api/pedidos' : '/api/pedidos/meus'),
    api(agente ? '/api/clientes' : `/api/clientes/${usuarioId}`),
  ])
  return { automoveis, pedidos, cadastros }
}

export default function Dashboard({ usuario, onSair }) {
  const agente = usuario.papel === 'AGENTE'
  const [automoveis, setAutomoveis] = useState([])
  const [pedidos, setPedidos] = useState([])
  const [clientes, setClientes] = useState([])
  const [perfil, setPerfil] = useState(null)
  const [rendimentos, setRendimentos] = useState([])
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [carregando, setCarregando] = useState(true)

  async function carregar() {
    try {
      const dados = await buscarDadosPainel(agente, usuario.id)
      setAutomoveis(dados.automoveis)
      setPedidos(dados.pedidos)
      if (agente) setClientes(dados.cadastros)
      else {
        setPerfil(dados.cadastros)
        setRendimentos(dados.cadastros.rendimentos || [])
      }
    } catch (error) {
      setErro(error.message)
    }
  }

  useEffect(() => {
    let ativo = true
    buscarDadosPainel(agente, usuario.id)
      .then((dados) => {
        if (!ativo) return
        setAutomoveis(dados.automoveis)
        setPedidos(dados.pedidos)
        if (agente) setClientes(dados.cadastros)
        else {
          setPerfil(dados.cadastros)
          setRendimentos(dados.cadastros.rendimentos || [])
        }
      })
      .catch((error) => {
        if (ativo) setErro(error.message)
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })
    return () => { ativo = false }
  }, [agente, usuario.id])

  async function acao(metodo, caminho, dados, sucesso) {
    setErro('')
    setMensagem('')
    try {
      await api(caminho, { method: metodo, body: dados ? JSON.stringify(dados) : undefined })
      setMensagem(sucesso)
      await carregar()
    } catch (error) {
      setErro(error.message)
    }
  }

  function criarPedido(event) {
    event.preventDefault()
    const form = event.currentTarget
    const automovelId = Number(new FormData(form).get('automovelId'))
    acao('POST', '/api/pedidos', { automovelId }, 'Pedido criado.')
    form.reset()
  }

  function alterarPedido(event, pedidoId) {
    event.preventDefault()
    const automovelId = Number(new FormData(event.currentTarget).get('automovelId'))
    acao('PUT', `/api/pedidos/${pedidoId}`, { automovelId }, 'Pedido atualizado.')
  }

  function avaliar(event, pedidoId) {
    event.preventDefault()
    const dados = new FormData(event.currentTarget)
    acao('POST', `/api/pedidos/${pedidoId}/avaliacao`, {
      parecer: dados.get('parecer'),
      observacao: dados.get('observacao'),
    }, 'Avaliação registrada.')
    event.currentTarget.reset()
  }

  function cadastrarAutomovel(event) {
    event.preventDefault()
    const dados = new FormData(event.currentTarget)
    acao('POST', '/api/automoveis', {
      matricula: dados.get('matricula'),
      ano: Number(dados.get('ano')),
      marca: dados.get('marca'),
      modelo: dados.get('modelo'),
      placa: dados.get('placa'),
    }, 'Automóvel cadastrado.')
    event.currentTarget.reset()
  }

  function criarContrato(event, pedidoId) {
    event.preventDefault()
    const dados = new FormData(event.currentTarget)
    acao('POST', `/api/pedidos/${pedidoId}/contrato`, {
      valor: Number(dados.get('valor')),
      taxaJuros: Number(dados.get('taxaJuros')),
      parcelas: Number(dados.get('parcelas')),
    }, 'Contrato de crédito registrado.')
    event.currentTarget.reset()
  }

  async function atualizarPerfil(event) {
    event.preventDefault()
    const dados = new FormData(event.currentTarget)
    const rendimentosAtualizados = rendimentos.map((rendimento, index) => ({
      entidadeEmpregadora: dados.get(`empregador-${index}`),
      valor: Number(dados.get(`rendimento-${index}`)),
    }))
    await acao('PUT', `/api/clientes/${usuario.id}`, {
      nome: dados.get('nome'),
      rg: dados.get('rg'),
      endereco: dados.get('endereco'),
      profissao: dados.get('profissao'),
      rendimentos: rendimentosAtualizados,
    }, 'Dados atualizados.')
  }

  async function excluirConta() {
    if (!window.confirm('Deseja realmente encerrar sua conta? Esta ação não pode ser desfeita.')) return
    try {
      await api(`/api/clientes/${usuario.id}`, { method: 'DELETE' })
      onSair()
    } catch (error) {
      setErro(error.message)
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/painel"><span className="brand-mark">V</span> Veloce</a>
        <div className="user-menu">
          <span>{usuario.nome} <small>{agente ? 'Agente' : 'Cliente'}</small></span>
          <button className="button-light" onClick={onSair}>Sair</button>
        </div>
      </header>

      <section className="welcome">
        <div>
          <span className="eyebrow">{agente ? 'PAINEL DO AGENTE' : 'ÁREA DO CLIENTE'}</span>
          <h1>{agente ? 'Gestão de pedidos' : `Olá, ${usuario.nome.split(' ')[0]}!`}</h1>
          <p>{agente ? 'Analise solicitações e acompanhe sua operação.' : 'Acompanhe seus pedidos e encontre seu próximo carro.'}</p>
        </div>
        {!agente && <span className="welcome-icon" aria-hidden="true">↗</span>}
      </section>

      {erro && <p className="notice error-notice" role="alert">{erro}</p>}
      {mensagem && <p className="notice success-notice" role="status">{mensagem}</p>}
      {carregando ? <p className="loading">Carregando seus dados...</p> : (
        <>
          {!agente && (
            <section className="panel">
              <div className="section-heading">
                <div><span className="eyebrow">COMECE POR AQUI</span><h2>Solicitar aluguel</h2></div>
              </div>
              {automoveis.length === 0 ? <p>Nenhum automóvel disponível no momento.</p> : (
                <form className="inline-form" onSubmit={criarPedido}>
                  <label htmlFor="automovelId">Automóvel disponível</label>
                  <select id="automovelId" name="automovelId" required defaultValue="">
                    <option value="" disabled>Selecione um automóvel</option>
                    {automoveis.map((carro) => (
                      <option key={carro.id} value={carro.id}>
                        {carro.marca} {carro.modelo} ({carro.ano}) · {carro.placa}
                      </option>
                    ))}
                  </select>
                  <button type="submit">Criar pedido</button>
                </form>
              )}
            </section>
          )}

          <section className="panel">
            <div className="section-heading">
              <div><span className="eyebrow">{agente ? 'ACOMPANHAMENTO' : 'SEUS ALUGUÉIS'}</span><h2>{agente ? 'Pedidos recebidos' : 'Meus pedidos'}</h2></div>
              <span className="count">{pedidos.length} {pedidos.length === 1 ? 'pedido' : 'pedidos'}</span>
            </div>
            {pedidos.length === 0 ? <p className="empty-state">Ainda não há pedidos para exibir.</p> : (
              <div className="order-list">
                {pedidos.map((pedido) => (
                  <article className="order-card" key={pedido.id}>
                    <div className="order-car">
                      <span className="car-icon" aria-hidden="true">▰</span>
                      <div>
                        <strong>{pedido.automovel.marca} {pedido.automovel.modelo}</strong>
                        <small>{pedido.automovel.ano} · {pedido.automovel.placa} · Criado em {formatarData(pedido.dataCriacao)}</small>
                        {agente && <small>Cliente: {pedido.clienteNome}</small>}
                      </div>
                    </div>
                    <div className="order-actions">
                      <span className={`status status-${pedido.status.toLowerCase()}`}>{rotuloStatus[pedido.status] || pedido.status}</span>
                      {!agente && ['CRIADO', 'EM_ANALISE'].includes(pedido.status) && (
                        <>
                          {pedido.status === 'CRIADO' && (
                            <form className="change-form" onSubmit={(event) => alterarPedido(event, pedido.id)}>
                              <select name="automovelId" aria-label="Alterar automóvel" defaultValue={pedido.automovel.id}>
                                {automoveis.map((carro) => (
                                  <option key={carro.id} value={carro.id}>
                                    {carro.marca} {carro.modelo} ({carro.ano})
                                  </option>
                                ))}
                              </select>
                              <button className="button-light" type="submit">Alterar</button>
                            </form>
                          )}
                          <button className="button-light danger" onClick={() =>
                            acao('PATCH', `/api/pedidos/${pedido.id}/cancelar`, null, 'Pedido cancelado.')
                          }>Cancelar</button>
                        </>
                      )}
                      {agente && pedido.status === 'CRIADO' && (
                        <button onClick={() =>
                          acao('PATCH', `/api/pedidos/${pedido.id}/analise`, null, 'Pedido encaminhado para análise.')
                        }>Iniciar análise</button>
                      )}
                      {agente && pedido.status === 'EM_ANALISE' && (
                        <form className="assessment-form" onSubmit={(event) => avaliar(event, pedido.id)}>
                          <select name="parecer" aria-label="Parecer" defaultValue="POSITIVO">
                            <option value="POSITIVO">Aprovar</option>
                            <option value="NEGATIVO">Reprovar</option>
                          </select>
                          <input name="observacao" maxLength="2000" placeholder="Observação (opcional)" />
                          <button type="submit">Registrar parecer</button>
                        </form>
                      )}
                      {pedido.possuiContratoCredito && <span className="status status-aprovado">Crédito contratado</span>}
                      {agente && usuario.tipoAgente === 'BANCO' && pedido.status === 'APROVADO' && !pedido.possuiContratoCredito && (
                        <form className="contract-form" onSubmit={(event) => criarContrato(event, pedido.id)}>
                          <input name="valor" type="number" min="0.01" step="0.01" placeholder="Valor do crédito" required />
                          <input name="taxaJuros" type="number" min="0" step="0.01" placeholder="Juros (%)" required />
                          <input name="parcelas" type="number" min="1" step="1" placeholder="Parcelas" required />
                          <button type="submit">Gerar contrato</button>
                        </form>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {agente ? (
            <>
              <section className="panel">
                <div className="section-heading">
                  <div><span className="eyebrow">FROTA</span><h2>Automóveis cadastrados</h2></div>
                </div>
                <form className="vehicle-form" onSubmit={cadastrarAutomovel}>
                  <input name="matricula" placeholder="Matrícula" required />
                  <input name="ano" type="number" min="1900" max="2100" placeholder="Ano" required />
                  <input name="marca" placeholder="Marca" required />
                  <input name="modelo" placeholder="Modelo" required />
                  <input name="placa" placeholder="Placa" required />
                  <button type="submit">Adicionar</button>
                </form>
                <div className="vehicle-list">
                  {automoveis.map((carro) => (
                    <div className="vehicle-row" key={carro.id}>
                      <span>{carro.marca} {carro.modelo} <small>{carro.ano} · {carro.placa}</small></span>
                      <button className="button-light danger" onClick={() =>
                        acao('DELETE', `/api/automoveis/${carro.id}`, null, 'Automóvel removido.')
                      }>Excluir</button>
                    </div>
                  ))}
                </div>
              </section>
              <section className="panel">
                <div className="section-heading">
                  <div><span className="eyebrow">CADASTROS</span><h2>Clientes</h2></div>
                  <span className="count">{clientes.length} clientes</span>
                </div>
                <div className="client-list">
                  {clientes.map((cliente) => (
                    <div className="client-row" key={cliente.id}>
                      <strong>{cliente.nome}</strong>
                      <span>{cliente.login}</span>
                      <span>CPF {cliente.cpf}</span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          ) : perfil && (
            <section className="panel">
              <div className="section-heading">
                <div><span className="eyebrow">SEUS DADOS</span><h2>Perfil do cliente</h2></div>
                <button className="button-light danger" onClick={excluirConta}>Encerrar conta</button>
              </div>
              <form className="profile-form" onSubmit={atualizarPerfil}>
                <label>Nome<input name="nome" defaultValue={perfil.nome} required /></label>
                <label>RG<input name="rg" defaultValue={perfil.rg} required /></label>
                <label>Endereço<input name="endereco" defaultValue={perfil.endereco} required /></label>
                <label>Profissão<input name="profissao" defaultValue={perfil.profissao || ''} /></label>
                {rendimentos.map((rendimento, index) => (
                  <div className="income-row" key={`${rendimento.entidadeEmpregadora}-${index}`}>
                    <label>Empregador<input name={`empregador-${index}`} defaultValue={rendimento.entidadeEmpregadora} required /></label>
                    <label>Rendimento mensal (R$)<input name={`rendimento-${index}`} type="number" min="0" step="0.01" defaultValue={rendimento.valor} required /></label>
                    <button className="button-light danger" type="button" onClick={() =>
                      setRendimentos(rendimentos.filter((_, indice) => indice !== index))
                    }>Remover</button>
                  </div>
                ))}
                {rendimentos.length < 3 && (
                  <button className="button-light" type="button" onClick={() =>
                    setRendimentos([...rendimentos, { entidadeEmpregadora: '', valor: '' }])
                  }>Adicionar rendimento</button>
                )}
                <button type="submit">Salvar alterações</button>
              </form>
            </section>
          )}
        </>
      )}
      <footer className="app-footer">Veloce · Gestão de aluguel de automóveis</footer>
    </main>
  )
}

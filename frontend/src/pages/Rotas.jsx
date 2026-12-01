import { useEffect, useMemo, useState } from 'react'
import '../styles/Rotas.css'
import LoadingRota from './LoadingRota.jsx'

const API = 'http://127.0.0.1:8000/api'

function lerJson(response) {
  if (!response.ok) {
    throw new Error('Erro ao carregar dados')
  }

  return response.json()
}

function normalizarCodigo(valor) {
  return String(valor ?? '').trim().toUpperCase()
}

function chaveDaAresta(origem, destino) {
  return [normalizarCodigo(origem), normalizarCodigo(destino)]
    .sort()
    .join('::')
}

function codigoDoPonto(ponto, estantesPorId) {
  const estante = estantesPorId.get(String(ponto))
  return normalizarCodigo(estante?.codigo ?? ponto)
}

// Posiciona as estantes de acordo com o código.
function calcularPosicoes(estantes) {
  const colunas = 5
  const espacoX = 120
  const espacoY = 110
  const margem = 58

  const mapa = new Map()
  let maiorLinha = 0

  estantes.forEach((estante) => {
    const codigo = normalizarCodigo(estante.codigo)
    const numero = Number(codigo.replace('E', ''))

    if (!Number.isNaN(numero) && numero > 0) {
      const indice = numero - 1
      const coluna = indice % colunas
      const linha = Math.floor(indice / colunas)

      mapa.set(String(estante.id), {
        x: margem + coluna * espacoX,
        y: margem + linha * espacoY,
      })

      maiorLinha = Math.max(maiorLinha, linha)
    }
  })

  return {
    mapa,
    largura: margem * 2 + (colunas - 1) * espacoX,
    altura: margem * 2 + maiorLinha * espacoY,
  }
}

function montarParadas(produtos, estantes, rotaCalculada) {
  if (Array.isArray(rotaCalculada) && rotaCalculada.length > 0) {
    return rotaCalculada.map((item) => {
      const produtoOriginal = produtos.find(
        (produto) =>
          String(produto.id) === String(item.produto_id)
      )

      const estante = estantes.find(
        (estante) =>
          normalizarCodigo(estante.codigo) ===
          normalizarCodigo(item.local)
      )

      return {
        produto: {
          id: item.produto_id,
          nome:
            produtoOriginal?.nome ||
            produtoOriginal?.produto ||
            item.produto,
        },
        codigo: item.local,
        estanteId: estante?.id ?? null,
        distancia: item.distancia,
        caminho: Array.isArray(item.caminho)
          ? item.caminho
          : [],
      }
    })
  }

  return produtos
    .map((produto) => {
      const estanteId =
        produto?.estante?.id ?? produto?.estante_id

      const estante = estantes.find(
        (item) => String(item.id) === String(estanteId)
      )

      return {
        produto,
        codigo:
          produto?.estante?.codigo ||
          produto?.local ||
          estante?.codigo ||
          '',
        estanteId: estante?.id ?? estanteId ?? null,
        caminho: [],
        distancia: 0,
      }
    })
    .filter((parada) => parada.codigo)
}

function mesmaEstante(parada, estante) {
  return (
    String(parada.estanteId) === String(estante.id) ||
    normalizarCodigo(parada.codigo) ===
      normalizarCodigo(estante.codigo)
  )
}

function estadoDaEstante(estante, paradas, indiceAtual) {
  const indices = paradas
    .map((parada, indice) =>
      mesmaEstante(parada, estante) ? indice : -1
    )
    .filter((indice) => indice >= 0)

  if (indices.length === 0) return 'neutra'

  if (indices.every((indice) => indice < indiceAtual)) {
    return 'coletada'
  }

  if (indices.includes(indiceAtual)) {
    return 'atual'
  }

  return 'pendente'
}

function estadoDaParada(indice, indiceAtual) {
  if (indice < indiceAtual) return 'coletada'
  if (indice === indiceAtual) return 'atual'
  return 'pendente'
}

function formatarData(data) {
  if (!data) return 'Data não disponível'

  const valor = new Date(data)

  if (Number.isNaN(valor.getTime())) {
    return 'Data não disponível'
  }

  return valor.toLocaleString('pt-BR')
}

function Rotas({
  produtos = [],
  onVoltar,
  onSair,
  rotaCalculada = [],
  dikstra = null,
}) {
  const [estantes, setEstantes] = useState([])
  const [arestas, setArestas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [indiceAtual, setIndiceAtual] = useState(0)

  // Histórico de rotas
  const [historico, setHistorico] = useState([])
  const [mostrarHistorico, setMostrarHistorico] = useState(false)
  const [carregandoHistorico, setCarregandoHistorico] = useState(false)
  const [erroHistorico, setErroHistorico] = useState('')
  const [rotaSelecionadaHistorico, setRotaSelecionadaHistorico] =
    useState(null)

  // Carregar estantes e conexões.
  useEffect(() => {
    let ativo = true

    Promise.all([
      fetch(`${API}/estantes`).then(lerJson),
      fetch(`${API}/arestas`).then(lerJson),
    ])
      .then(([dadosEstantes, dadosArestas]) => {
        if (!ativo) return

        const estantesValidas = Array.isArray(dadosEstantes)
          ? dadosEstantes.filter(
              (estante) =>
                normalizarCodigo(estante.codigo) !== 'ENTRADA'
            )
          : []

        const arestasValidas = Array.isArray(dadosArestas)
          ? dadosArestas.filter(
              (aresta) =>
                estantesValidas.some(
                  (e) =>
                    String(e.id) ===
                    String(aresta.estante_origem_id)
                ) &&
                estantesValidas.some(
                  (e) =>
                    String(e.id) ===
                    String(aresta.estante_destino_id)
                )
            )
          : []

        setEstantes(estantesValidas)
        setArestas(arestasValidas)
      })
      .catch(() => {
        if (ativo) {
          setErro('Não foi possível carregar o mapa do estoque.')
        }
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => {
      ativo = false
    }
  }, [])

  // Reiniciar o progresso quando uma nova rota for recebida.
  useEffect(() => {
    setIndiceAtual(0)
  }, [rotaCalculada])

  // Buscar histórico do funcionário logado.
  async function buscarHistorico() {
    setCarregandoHistorico(true)
    setErroHistorico('')
    setRotaSelecionadaHistorico(null)

    try {
      const token = localStorage.getItem('token')

      const response = await fetch(`${API}/historico-rotas`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })

      const dados = await response.json().catch(() => null)

      if (response.status === 401) {
        if (onSair) onSair()
        return
      }

      if (!response.ok) {
        throw new Error(
          dados?.message || 'Não foi possível carregar o histórico.'
        )
      }

      setHistorico(
        Array.isArray(dados?.historico)
          ? dados.historico
          : []
      )

      setMostrarHistorico(true)
    } catch (erro) {
      setErroHistorico(erro.message)
      setMostrarHistorico(true)
    } finally {
      setCarregandoHistorico(false)
    }
  }

  function fecharHistorico() {
    setMostrarHistorico(false)
    setRotaSelecionadaHistorico(null)
    setErroHistorico('')
  }

  const estantesPorId = useMemo(
    () =>
      new Map(
        estantes.map((estante) => [
          String(estante.id),
          estante,
        ])
      ),
    [estantes]
  )

  const posicoes = useMemo(
    () => calcularPosicoes(estantes),
    [estantes]
  )

  const paradas = useMemo(
    () => montarParadas(produtos, estantes, rotaCalculada),
    [produtos, estantes, rotaCalculada]
  )

  // Identificar conexões utilizadas pela rota.
  const arestasDaRota = useMemo(() => {
    const pares = new Set()

    function adicionarCaminho(caminho) {
      if (!Array.isArray(caminho)) return

      for (let i = 0; i < caminho.length - 1; i++) {
        const origem = codigoDoPonto(
          caminho[i],
          estantesPorId
        )

        const destino = codigoDoPonto(
          caminho[i + 1],
          estantesPorId
        )

        if (origem && destino) {
          pares.add(chaveDaAresta(origem, destino))
        }
      }
    }

    if (Array.isArray(rotaCalculada)) {
      rotaCalculada.forEach((parada) => {
        adicionarCaminho(parada.caminho)
      })
    }

    adicionarCaminho(dikstra)

    return pares
  }, [rotaCalculada, dikstra, estantesPorId])

  const estanteEntrada = estantes.find(
    (estante) => normalizarCodigo(estante.codigo) === 'E01'
  )

  const pontoEntrada = estanteEntrada
    ? posicoes.mapa.get(String(estanteEntrada.id))
    : null

  const concluida =
    paradas.length > 0 && indiceAtual >= paradas.length

  const atual = paradas[indiceAtual]

  function confirmarColeta() {
    setIndiceAtual((indice) =>
      Math.min(indice + 1, paradas.length)
    )
  }

  return (
    <div className="rotas">

      <header className="rotas-header">
        <div>
          <h1>Rota de coleta</h1>
          <p>Acompanhe as posições no estoque</p>
        </div>
      </header>

      {carregando && <LoadingRota />}

      {erro && <p>{erro}</p>}

      {!carregando && !erro && (
        <div className="rotas-layout">

          <section
            className="rotas-mapa"
            aria-label="Mapa do estoque"
          >
            <svg
              viewBox={`0 0 ${posicoes.largura} ${posicoes.altura}`}
              role="img"
              aria-label="Mapa das estantes do estoque"
            >

              {/* Conexões das estantes */}
              {arestas.map((aresta) => {
                const origem = posicoes.mapa.get(
                  String(aresta.estante_origem_id)
                )

                const destino = posicoes.mapa.get(
                  String(aresta.estante_destino_id)
                )

                if (!origem || !destino) return null

                const codigoOrigem = estantesPorId.get(
                  String(aresta.estante_origem_id)
                )?.codigo

                const codigoDestino = estantesPorId.get(
                  String(aresta.estante_destino_id)
                )?.codigo

                const chave = chaveDaAresta(
                  codigoOrigem,
                  codigoDestino
                )

                const ativa = arestasDaRota.has(chave)

                return (
                  <line
                    key={aresta.id}
                    className={
                      ativa
                        ? 'rotas-aresta rotas-aresta-ativa'
                        : 'rotas-aresta'
                    }
                    x1={origem.x}
                    y1={origem.y}
                    x2={destino.x}
                    y2={destino.y}
                    stroke={ativa ? '#1687e8' : '#8d8d8d'}
                    strokeWidth={ativa ? 7 : 4}
                    strokeLinecap="round"
                  />
                )
              })}

              {/* Estantes */}
              {estantes.map((estante) => {
                const ponto = posicoes.mapa.get(
                  String(estante.id)
                )

                if (!ponto) return null

                const estado = estadoDaEstante(
                  estante,
                  paradas,
                  indiceAtual
                )

                return (
                  <g
                    key={estante.id}
                    className={`rotas-no rotas-no-${estado}`}
                  >
                    <circle
                      cx={ponto.x}
                      cy={ponto.y}
                      r="30"
                    />

                    <text
                      x={ponto.x}
                      y={ponto.y}
                    >
                      {estante.codigo}
                    </text>
                  </g>
                )
              })}

              {/* Entrada na E01 */}
              {pontoEntrada && (
                <g className="rotas-entrada">
                  <text
                    x={pontoEntrada.x}
                    y={pontoEntrada.y - 43}
                    textAnchor="middle"
                    fill="#1687e8"
                    fontSize="15"
                    fontWeight="700"
                  >
                    ENTRADA
                  </text>

                  <line
                    x1={pontoEntrada.x}
                    y1={pontoEntrada.y - 31}
                    x2={pontoEntrada.x}
                    y2={pontoEntrada.y - 27}
                    stroke="#1687e8"
                    strokeWidth="3"
                  />
                </g>
              )}

            </svg>
          </section>

          <aside className="rotas-painel">

            <section className="rotas-atual">

              <h2>Produto Atual</h2>

              {!atual && !concluida && (
                <p>
                  Nenhum produto selecionado para esta rota.
                </p>
              )}

              {concluida && (
                <p className="rotas-conclusao">
                  Coleta concluída. Todos os produtos da rota
                  foram confirmados.
                </p>
              )}

              {atual && (
                <>
                  <p className="rotas-produto-nome">
                    {atual.produto.nome}
                  </p>

                  <p className="rotas-posicao">
                    Posição: {atual.codigo}
                  </p>

                  <button
                    type="button"
                    className="rotas-confirmar"
                    onClick={confirmarColeta}
                  >
                    Confirmar Coleta
                  </button>
                </>
              )}

            </section>

            <ol className="rotas-lista">
              {paradas.map((parada, indice) => {
                const estado = estadoDaParada(
                  indice,
                  indiceAtual
                )

                return (
                  <li
                    key={`${parada.produto.id}-${indice}`}
                    className={`rotas-item rotas-item-${estado}`}
                  >
                    <span
                      className="rotas-item-marca"
                      aria-hidden="true"
                    />

                    <span>
                      {indice + 1}. {parada.produto.nome} - {parada.codigo}
                    </span>
                  </li>
                )
              })}
            </ol>

            <button
              type="button"
              className="rotas-historico-btn"
              onClick={buscarHistorico}
              disabled={carregandoHistorico}
            >
              {carregandoHistorico
                ? 'Carregando histórico...'
                : 'Histórico de rotas'}
            </button>

            <button
              type="button"
              className="rotas-voltar"
              onClick={onVoltar}
            >
              Voltar
            </button>

          </aside>
        </div>
      )}

      {/* Modal do histórico */}
      {mostrarHistorico && (
        <div
          className="historico-overlay"
          onClick={fecharHistorico}
        >
          <div
            className="historico-container"
            onClick={(evento) => evento.stopPropagation()}
          >

            <header className="historico-header">
              <div>
                <h2>Histórico de rotas</h2>
                <p>Rotas realizadas anteriormente</p>
              </div>

              <button
                type="button"
                className="historico-fechar"
                onClick={fecharHistorico}
                aria-label="Fechar histórico"
              >
                ×
              </button>
            </header>

            {erroHistorico && (
              <div className="historico-erro">
                {erroHistorico}
              </div>
            )}

            {historico.length === 0 && !erroHistorico ? (
              <div className="historico-vazio">
                <p>Nenhuma rota registrada até o momento.</p>
              </div>
            ) : (
              <div className="historico-lista">

                {historico.map((item) => (
                  <article
                    className="historico-card"
                    key={item.id}
                  >
                    <div className="historico-card-info">
                      <h3>Rota #{item.id}</h3>

                      <p className="historico-data">
                        {formatarData(item.created_at)}
                      </p>

                      <p>
                        <strong>Distância total:</strong>{' '}
                        {item.distancia_total ?? 0}
                      </p>

                      <p>
                        <strong>Produtos:</strong>{' '}
                        {Array.isArray(item.rota)
                          ? item.rota.length
                          : 0}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="historico-detalhes-btn"
                      onClick={() =>
                        setRotaSelecionadaHistorico(item)
                      }
                    >
                      Ver detalhes
                    </button>
                  </article>
                ))}

              </div>
            )}

            {/* Detalhes da rota selecionada */}
            {rotaSelecionadaHistorico && (
              <section className="historico-detalhes">

                <div className="historico-detalhes-header">
                  <h3>
                    Detalhes da rota #{rotaSelecionadaHistorico.id}
                  </h3>

                  <button
                    type="button"
                    className="historico-detalhes-fechar"
                    onClick={() =>
                      setRotaSelecionadaHistorico(null)
                    }
                  >
                    Fechar detalhes
                  </button>
                </div>

                <div className="historico-resumo">
                  <p>
                    <strong>Data:</strong>{' '}
                    {formatarData(
                      rotaSelecionadaHistorico.created_at
                    )}
                  </p>

                  <p>
                    <strong>Distância total:</strong>{' '}
                    {rotaSelecionadaHistorico.distancia_total ?? 0}
                  </p>
                </div>

                <h4>Produtos e trajeto</h4>

                {Array.isArray(rotaSelecionadaHistorico.rota) &&
                rotaSelecionadaHistorico.rota.length > 0 ? (
                  <div className="historico-produtos">

                    {rotaSelecionadaHistorico.rota.map(
                      (parada, indice) => (
                        <article
                          className="historico-produto"
                          key={`${parada.produto_id}-${indice}`}
                        >
                          <div className="historico-produto-titulo">
                            <span className="historico-numero">
                              {indice + 1}
                            </span>

                            <div>
                              <h5>{parada.produto}</h5>
                              <p>
                                Estante: <strong>{parada.local}</strong>
                              </p>
                            </div>
                          </div>

                          <div className="historico-produto-info">
                            <p>
                              <strong>Distância do trecho:</strong>{' '}
                              {parada.distancia ?? 0}
                            </p>

                            <p>
                              <strong>Caminho:</strong>
                            </p>

                            {Array.isArray(parada.caminho) &&
                            parada.caminho.length > 0 ? (
                              <div className="historico-caminho">
                                {parada.caminho.map(
                                  (ponto, pontoIndice) => (
                                    <span
                                      className="historico-caminho-ponto"
                                      key={`${ponto}-${pontoIndice}`}
                                    >
                                      {ponto}

                                      {pontoIndice <
                                        parada.caminho.length - 1 && (
                                        <span className="historico-seta">
                                          →
                                        </span>
                                      )}
                                    </span>
                                  )
                                )}
                              </div>
                            ) : (
                              <p>Trajeto não disponível.</p>
                            )}
                          </div>
                        </article>
                      )
                    )}

                  </div>
                ) : (
                  <p>Não há produtos registrados nesta rota.</p>
                )}

              </section>
            )}

          </div>
        </div>
      )}

    </div>
  )
}

export default Rotas

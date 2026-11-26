import '../styles/LoadingRota.css'

import '../styles/LoadingRota.css'

function LoadingRota({
  mensagem = 'Calculando a melhor rota...',
  descricao = 'Algoritmo de Dijkstra em execução'
}) {
  return (
    <div className="loading-rota-overlay">

      <div className="loading-rota-container" role="status">

        <svg
          viewBox="0 0 300 180"
          className="loading-rota-grafo"
          aria-hidden="true"
        >

          {/* Arestas do grafo */}
          <path
            className="loading-rota-arestas"
            d="M40 30H260
               M40 90H260
               M40 150H260
               M40 30V150
               M150 30V150
               M260 30V150"
          />

          {/* Caminho animado */}
          <path
            className="loading-rota-caminho"
            d="M40 30H150V90H260V150"
          />

          {/* Vértices */}
          {Array.from({ length: 9 }, (_, i) => {
            const x = 40 + (i % 3) * 110
            const y = 30 + Math.floor(i / 3) * 60

            const caminho = [0, 1, 4, 5, 8]
            const ordem = caminho.indexOf(i)

            return (
              <g key={i}>

                <circle
                  cx={x}
                  cy={y}
                  r="21"
                  className={
                    ordem >= 0
                      ? 'loading-rota-no loading-rota-no-ativo'
                      : 'loading-rota-no'
                  }
                  style={{
                    animationDelay: `${ordem * 0.25}s`
                  }}
                />

                <text x={x} y={y}>
                  E{String(i + 1).padStart(2, '0')}
                </text>

              </g>
            )
          })}

        </svg>

        <h2>{mensagem}</h2>

        <p>{descricao}</p>

        <div className="loading-rota-barra">
          <div className="loading-rota-progresso" />
        </div>

      </div>

    </div>
  )
}

export default LoadingRota